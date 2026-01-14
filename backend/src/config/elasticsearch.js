const { Client } = require('@elastic/elasticsearch');

let client = null;

async function initElasticsearch() {
  try {
    client = new Client({
      node: process.env.ES_URL || 'http://localhost:9200',
      auth: process.env.ES_USERNAME ? {
        username: process.env.ES_USERNAME,
        password: process.env.ES_PASSWORD
      } : undefined
    });

    // 测试连接
    await client.ping();
    return client;
  } catch (error) {
    console.error('Elasticsearch连接失败:', error);
    return null;
  }
}

function getESClient() {
  return client;
}

// 索引名称
const RESOURCE_INDEX = 'learning_resources';

// 创建索引
async function createResourceIndex() {
  if (!client) return false;

  try {
    const indexExists = await client.indices.exists({
      index: RESOURCE_INDEX
    });

    if (!indexExists) {
      await client.indices.create({
        index: RESOURCE_INDEX,
        body: {
          settings: {
            number_of_shards: 1,
            number_of_replicas: 1,
            analysis: {
              analyzer: {
                ik_smart: {
                  type: 'custom',
                  tokenizer: 'ik_smart'
                }
              }
            }
          },
          mappings: {
            properties: {
              id: { type: 'integer' },
              title: {
                type: 'text',
                analyzer: 'ik_smart',
                search_analyzer: 'ik_smart'
              },
              description: {
                type: 'text',
                analyzer: 'ik_smart'
              },
              file_name: {
                type: 'text',
                analyzer: 'ik_smart'
              },
              uploader_id: { type: 'integer' },
              college_id: { type: 'integer' },
              major_id: { type: 'integer' },
              general_course_id: { type: 'integer' },
              category_id: { type: 'integer' },
              file_type: { type: 'keyword' },
              download_count: { type: 'integer' },
              view_count: { type: 'integer' },
              created_at: { type: 'date' }
            }
          }
        }
      });
      console.log('✓ Elasticsearch索引创建成功');
    }

    return true;
  } catch (error) {
    console.error('创建Elasticsearch索引失败:', error);
    return false;
  }
}

// 索引单个资源
async function indexResource(resource) {
  if (!client) return false;

  try {
    await client.index({
      index: RESOURCE_INDEX,
      id: resource.id.toString(),
      body: {
        id: resource.id,
        title: resource.title,
        description: resource.description || '',
        file_name: resource.file_name,
        uploader_id: resource.uploader_id,
        college_id: resource.college_id,
        major_id: resource.major_id,
        general_course_id: resource.general_course_id,
        category_id: resource.category_id,
        file_type: resource.file_type,
        download_count: resource.download_count || 0,
        view_count: resource.view_count || 0,
        created_at: resource.created_at
      }
    });
    return true;
  } catch (error) {
    console.error('索引资源失败:', error);
    return false;
  }
}

// 批量索引资源
async function bulkIndexResources(resources) {
  if (!client) return false;

  try {
    const body = resources.flatMap(resource => [
      { index: { _index: RESOURCE_INDEX, _id: resource.id.toString() } },
      {
        id: resource.id,
        title: resource.title,
        description: resource.description || '',
        file_name: resource.file_name,
        uploader_id: resource.uploader_id,
        college_id: resource.college_id,
        major_id: resource.major_id,
        general_course_id: resource.general_course_id,
        category_id: resource.category_id,
        file_type: resource.file_type,
        download_count: resource.download_count || 0,
        view_count: resource.view_count || 0,
        created_at: resource.created_at
      }
    ]);

    await client.bulk({ body });
    return true;
  } catch (error) {
    console.error('批量索引资源失败:', error);
    return false;
  }
}

// 搜索资源
async function searchResources(query, filters = {}, from = 0, size = 20) {
  if (!client) return null;

  try {
    const must = [];

    // 关键词搜索
    if (query) {
      must.push({
        multi_match: {
          query,
          fields: ['title^2', 'description', 'file_name'],
          type: 'best_fields',
          fuzziness: 'AUTO'
        }
      });
    }

    // 过滤器
    const filter = [];

    if (filters.college_id) {
      filter.push({ term: { college_id: filters.college_id } });
    }
    if (filters.major_id) {
      filter.push({ term: { major_id: filters.major_id } });
    }
    if (filters.general_course_id) {
      filter.push({ term: { general_course_id: filters.general_course_id } });
    }
    if (filters.category_id) {
      filter.push({ term: { category_id: filters.category_id } });
    }
    if (filters.file_type) {
      filter.push({ term: { file_type: filters.file_type } });
    }

    const queryBody = {
      bool: {
        must: must.length > 0 ? must : [{ match_all: {} }],
        filter
      }
    };

    const response = await client.search({
      index: RESOURCE_INDEX,
      body: {
        query: queryBody,
        from,
        size,
        sort: [
          { download_count: { order: 'desc' } },
          { created_at: { order: 'desc' } }
        ],
        highlight: {
          fields: {
            title: {},
            description: {}
          }
        }
      }
    });

    return {
      total: response.hits.total.value,
      hits: response.hits.hits.map(hit => ({
        id: hit._source.id,
        ...hit._source,
        highlight: hit.highlight
      }))
    };
  } catch (error) {
    console.error('搜索资源失败:', error);
    return null;
  }
}

// 删除索引
async function deleteResource(resourceId) {
  if (!client) return false;

  try {
    await client.delete({
      index: RESOURCE_INDEX,
      id: resourceId.toString()
    });
    return true;
  } catch (error) {
    console.error('删除索引失败:', error);
    return false;
  }
}

module.exports = {
  initElasticsearch,
  getESClient,
  createResourceIndex,
  indexResource,
  bulkIndexResources,
  searchResources,
  deleteResource
};

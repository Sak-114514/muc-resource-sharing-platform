const { Resource } = require('../models');
const { searchResources } = require('../config/elasticsearch');
const { getCached, setCached } = require('../config/redis');

/**
 * 搜索资源
 */
async function search(req, res, next) {
  try {
    const {
      q,
      college_id,
      major_id,
      general_course_id,
      category_id,
      file_type,
      page = 1,
      limit = 20
    } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: '请输入搜索关键词'
      });
    }

    const from = (parseInt(page) - 1) * parseInt(limit);

    // 尝试使用Elasticsearch搜索
    const esResult = await searchResources(
      q,
      {
        college_id,
        major_id,
        general_course_id,
        category_id,
        file_type
      },
      from,
      parseInt(limit)
    );

    let resources = [];
    let total = 0;

    if (esResult && esResult.hits.length > 0) {
      // Elasticsearch搜索成功
      const resourceIds = esResult.hits.map(h => h.id);

      const dbResources = await Resource.find({
        _id: { $in: resourceIds },
        is_public: true,
        status: 'approved'
      })
      .populate('uploader', 'id username student_id')
      .populate('college', 'name')
      .populate('major', 'name')
      .lean();

      // 按照ES返回的顺序排序
      const resourceMap = new Map(dbResources.map(r => [r._id.toString(), r]));
      resources = resourceIds.map(id => resourceMap.get(id)).filter(r => r);
      total = esResult.total;
    } else {
      // Elasticsearch不可用，使用MongoDB文本搜索
      const query = {
        is_public: true,
        status: 'approved',
        $or: [
          { title: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { file_name: { $regex: q, $options: 'i' } }
        ]
      };

      if (college_id) query.college = college_id;
      if (major_id) query.major = major_id;
      if (general_course_id) query.general_course = general_course_id;
      if (category_id) query.category = category_id;
      if (file_type) query.file_type = file_type;

      const [count, rows] = await Promise.all([
        Resource.countDocuments(query),
        Resource.find(query)
          .populate('uploader', 'id username student_id')
          .sort({ download_count: -1, created_at: -1 })
          .limit(parseInt(limit))
          .skip(from)
          .lean()
      ]);

      resources = rows;
      total = count;
    }

    res.json({
      success: true,
      data: {
        query: q,
        resources,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取搜索建议（自动完成）
 */
async function searchSuggestions(req, res, next) {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    // 尝试从缓存获取
    const cacheKey = `search:suggestions:${q}`;
    let suggestions = await getCached(cacheKey);

    if (!suggestions) {
      // 从数据库获取建议
      const resources = await Resource.find({
        title: { $regex: `^${q}`, $options: 'i' },
        is_public: true,
        status: 'approved'
      })
      .select('id title')
      .sort({ download_count: -1 })
      .limit(10)
      .lean();

      suggestions = resources.map(r => r.title);

      // 缓存1小时
      await setCached(cacheKey, suggestions, 3600);
    }

    res.json({
      success: true,
      data: { suggestions }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  search,
  searchSuggestions
};

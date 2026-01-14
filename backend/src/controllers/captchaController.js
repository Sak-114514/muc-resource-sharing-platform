const svgCaptcha = require('svg-captcha');

/**
 * 生成验证码
 */
async function generateCaptcha(req, res, next) {
  try {
    // 生成验证码
    const captcha = svgCaptcha.create({
      size: 4, // 验证码长度
      ignoreChars: '0o1iIl', // 排除容易混淆的字符
      noise: 2, // 干扰线数量
      color: true, // 彩色验证码
      background: '#f0f2f5', // 背景色
      width: 120,
      height: 40,
      fontSize: 36
    });

    // 将验证码文本存储到 session 中
    req.session.captcha = captcha.text.toLowerCase();

    // 返回 SVG 图片
    res.set('Content-Type', 'image/svg+xml');
    res.send(captcha.data);
  } catch (error) {
    next(error);
  }
}

/**
 * 验证验证码
 */
function verifyCaptcha(req, text) {
  if (!req.session || !req.session.captcha) {
    return false;
  }
  const isValid = req.session.captcha === text.toLowerCase();
  // 验证后清除验证码，防止重复使用
  if (isValid) {
    delete req.session.captcha;
  }
  return isValid;
}

module.exports = {
  generateCaptcha,
  verifyCaptcha
};

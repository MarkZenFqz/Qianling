// 云函数入口文件
const cloud = require('wx-server-sdk');
const crypto = require('crypto');
//const bucketPrefix = 'cloud://dev-xxxx.8888-idc-4d11a4-1257831628/qr/'; // env: 'dev-xxxx'

// 初始化 cloud
cloud.init()

// 云函数入口函数
exports.main = async (event, context) => {
  const full_path = event.page + "?" + event.scene;
  const qr_name_hash = crypto.createHash('md5').update(full_path).digest('hex');
  const temp_id = qr_name_hash + '.jpg';

  try {
    // 先尝试获取文件，存在就直接返回临时路径
    let getURLReault = await cloud.getTempFileURL({
      fileList: [temp_id]
    });
    let fileObj = getURLReault.fileList[0];
    if (fileObj.tempFileURL != '') {
      fileObj.fromCache = true;
      return fileObj;
    } else {
      // 生成小程序码
      console.log(fileObj)
      const wxacodeResult = await cloud.openapi.wxacode.getUnlimited({
        scene: event.scene,
        page: event.page,
        width: 300,
        autoColor: true,
        // lineColor:
      })

      // 上传到云存储
      const uploadResult = await cloud.uploadFile({
        cloudPath: '0003邀请码/' + qr_name_hash + '.jpg',
        fileContent: wxacodeResult.buffer,
      });

      // 获取图片临时路径
      getURLReault = await cloud.getTempFileURL({
        fileList: [uploadResult.fileID]
      });
      fileObj = getURLReault.fileList[0];
      fileObj.fromCache = false;

      // 上传成功，获取文件临时url，返回临时路径的查询结果
      return fileObj;
    }
  } catch (err) {
    return err
  }

}
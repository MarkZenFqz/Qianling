// pages/my/report/report.js
const app = getApp();
const db = wx.cloud.database();
var user = {}
var detail = {temp: [], cloud: []};

Page({

  /**
   * 页面的初始数据
   */
  data: {
    detail: {
      temp: [],
      cloud: [],
    },
    name: "",
    say: ""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    wx.hideShareMenu()
    detail = {temp: [], cloud: []};
    db.collection("user").get({
      success(res){
        user = res.data[0]
      }
    })
  },
  
  /**
   * 选择详情图片
   */
  upDetail: function () {
    let the = this;
    let counts = 9 - detail.temp.length;
    wx.chooseImage({
      sizeType: ["original"],
      count: counts,
      success: function (res) {
        detail.temp = detail.temp.concat(res.tempFilePaths) //images是一个数组
        the.setData({
          detail: detail
        })
      },
    })
  },

  /**
  * 删除详情图片
  */
  deleteDetail: function (event) {
    var the = this;
    var position = event.currentTarget.dataset.index;
    detail.temp.splice(position, 1);
    the.setData({  // 渲染图片
      detail: detail,
    })
    wx.showToast({
      title: '删除成功',
    })
  },
  
  /* 发布 */
  submit: function (e) {
    let the = this;
    wx.showLoading({
      title: '提交中',
    })
    the.setData({
      load: true
    })
    the.data.name = e.detail.value.name;
    the.data.say = e.detail.value.say;
    if (detail.temp.length > 0) {
      if (the.data.name.length > 0) {
        if (the.data.say.length > 0) {
          the.saveDataToServer()
        } else {
          wx.showModal({content: '请输入举报说明'})
          wx.hideLoading()
          the.setData({
            load: false
          })
        }
      } else {
        wx.showModal({content: '请输入家教姓名'})
        wx.hideLoading()
        the.setData({
          load: false
        })
      }
    } else {
      wx.showModal({content: '至少1张证明照片'})
      wx.hideLoading()
      the.setData({
        load: false
      })
    }
  },

  /**
   * 保存到发布集合中
   */
  saveDataToServer: function () {
    var the = this
    for (let i = 0; i < detail.temp.length; i++) {
      wx.cloud.uploadFile({
        cloudPath: "举报/"+user._openid+the.data.name+i+".jpg",
        filePath: detail.temp[i],
      })
      let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/举报/"+store._id+store.mall_total+i+".jpg";
      detail.cloud.push(temp)
    }
    let date = new Date()
    db.collection('report').add({
      data: {
        user: user,
        name: the.data.name,
        say: the.data.say,  // 买进价格
        detail: detail.cloud,
        recommend: 0,
        views: 1,
        date: date,
        state: "审核中",
        comment: [],
        ranking: 0,
        bookmark: 0,
      }, success: function () {
        wx.showModal({
          content: '官方正在审核，审核结果会第一时间通知你',
          title: '提交成功',
          success: (result) => {
            the.setData({
              submit: true
            })
          }
        })
      }
    })
  },

  // 预览封面图片
  previewCover: function (e) {
    let the = this
    wx.showActionSheet({
      itemList: ["修改封面","预览封面"],
      success: (result) => {
        if (result.tapIndex==0){
          the.upCover()
        } else if (result.tapIndex==1){
          wx.previewImage({
            current: cover.temp,
            urls: [cover.temp]
          })
        }
      }
    })
  },

  // 预览详情图片
  previewDetail: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: detail.temp[index],
      urls: detail.temp
    })
  },

  // 预览轮播图片
  previewSwiper: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: swiper.temp[index],
      urls: swiper.temp
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      path: "/pages/home/login/login?target=/pages/home/home&scene="+user._openid+"&share_openid="+user._openid,
      imageUrl: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/素材/share.jpg",
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
  }
})
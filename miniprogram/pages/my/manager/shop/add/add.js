// pages/mine/manager/mall/add/add.js
const app = getApp();
const db = wx.cloud.database();
let user = {}
let classify = []
let cover = {temp: "", cloud: ""};
let swiper = {temp: [], cloud: []};
let detail = {temp: [], cloud: []};
let stamp_time  // 时间戳，用来给商品命名

Page({

  /**
   * 页面的初始数据
   */
  data: {
    cover: {
      temp: "",
      cloud: "",
    },
    swiper: {
      temp: [],
      cloud: [],
    },
    detail: {
      temp: [],
      cloud: [],
    },
    index: 0,
    name: "",
    price: "",
    total: 10000,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    wx.hideShareMenu()
    stamp_time = new Date().getTime()
    cover = {temp: "", cloud: ""};
    swiper = {temp: [], cloud: []};
    detail = {temp: [], cloud: []};
    classify = []
    // 获取店铺
    db.collection("classify").get({
      success(to){
        let temp = to.data
        for (let i=0; i<temp.length; i++){
          classify.push(temp[i].classify)
        }
        the.setData({
          classify: classify
        })
      }
    })
    db.collection("user").get({
      success(res){
        user = res.data[0]
      }
    })
  },

  // 选中分类
  classify(e){
    this.setData({
      index: e.detail.value
    })
  },

  /**
   * 选择封面图片
   */
  upCover: function () {
    let the = this;
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        cover.temp = res.tempFilePaths[0]
        cover.cloud = stamp_time+0+".jpg"
        the.setData({
          cover: cover
        })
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
   * 选择轮播图片
   */
  upSwiper: function () {
    let the = this;
    let counts = 9 - swiper.temp.length;
    wx.chooseImage({
      sizeType: ["original"],
      count: counts,
      success: function (res) {
        swiper.temp = swiper.temp.concat(res.tempFilePaths) //images是一个数组
        the.setData({
          swiper: swiper
        })
      },
    })
  },

  /**
  * 删除详情图片
  */
  deleteDetail: function (event) {
    let the = this;
    let position = event.currentTarget.dataset.index;
    detail.temp.splice(position, 1);
    the.setData({  // 渲染图片
      detail: detail,
    })
    wx.showToast({
      title: '删除成功',
    })
  },

  /**
  * 删除轮播图片
  */
  deleteSwiper: function (event) {
    let the = this;
    let position = event.currentTarget.dataset.index;
    swiper.temp.splice(position, 1);
    the.setData({  // 渲染图片
      swiper: swiper,
    })
    wx.showToast({
      title: '删除成功',
    })
  },

  /* 发布 */
  formSubmit: function (e) {
    let the = this;
    // 需要将图片存入到图片库中
		let one = "u4tC6T27q9QcAmcbiL25jvaPEe4xBYV1XSBUYZSO-N0" // 订单提醒
    wx.requestSubscribeMessage({tmplIds: [one]})
    wx.showLoading({
      title: '发布中',
    })
    the.data.name = e.detail.value.name;
    the.data.price = e.detail.value.price;
    the.data.original = e.detail.value.original;
    the.data.total = e.detail.value.total;
    the.data.purchase = e.detail.value.purchase;
    if (cover.temp.length > 0) {
      if (detail.temp.length > 0) {
        if (swiper.temp.length > 0) {
          if (the.data.name.length > 0) {
            if (the.data.purchase.length > 0) {
              if (Number(the.data.original) > 0) {
                if (Number(the.data.price) > 0) {
                  the.saveDataToServer();
                } else {
                  wx.showModal({content: '请输入商品积分'})
                  wx.hideLoading()
                }
              } else {
                wx.showModal({content: '请输入商品销售价'})
                wx.hideLoading()
              }
            } else {
              wx.showModal({content: '请输入商品进价'})
              wx.hideLoading()
            }
          } else {
            wx.showModal({content: '请输入商品名称'})
            wx.hideLoading()
          }
        } else {
          wx.showModal({content: '至少1张轮播图'})
          wx.hideLoading()
        }
      } else {
        wx.showModal({content: '至少1张详情图'})
        wx.hideLoading()
      }
    } else {
      wx.showModal({content: '至少1张封面图'})
      wx.hideLoading()
    }
  },

  /**
   * 保存到发布集合中
   */
  saveDataToServer: function () {
    let the = this
    wx.cloud.uploadFile({
      cloudPath: "商品封面/"+cover.cloud,
      filePath: cover.temp,
    })
    for (let i = 0; i < swiper.temp.length; i++) {
      wx.cloud.uploadFile({
        cloudPath: "商品轮播/"+stamp_time+i+".jpg",
        filePath: swiper.temp[i],
      })
      let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/商品轮播/"+stamp_time+i+".jpg";
      swiper.cloud.push(temp)
    }
    for (let i = 0; i < detail.temp.length; i++) {
      wx.cloud.uploadFile({
        cloudPath: "商品详情/"+stamp_time+i+".jpg",
        filePath: detail.temp[i],
      })
      let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/商品详情/"+stamp_time+i+".jpg";
      detail.cloud.push(temp)
    }
    let date = new Date()
    db.collection('mall').add({
      data: {
        user: user,
        classify: classify[the.data.index],
        name: the.data.name,
        cover: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/"+"商品封面/"+cover.cloud,
        price: Number(the.data.price),
        original: Number(the.data.original),
        purchase: the.data.purchase,  // 商品来源
        total: Number(the.data.total),
        detail: detail.cloud,
        swiper: swiper.cloud,
        store_name: "黔灵家教",
        recommend: 0,
        views: 1,
        date: date,
        state: "已上架",
        comment: [],
        ranking: 0,
        bookmark: 0,
        light: date,  // 点亮时间
        light_date: date.getFullYear()+""+date.getMonth()+""+date.getDate()+""+date.getDay(),
        cart_number: 0,
      }, success: function () {
        wx.showToast({
          title: '发布成功',
        })
        // 清空数据
        cover = {temp: "", cloud: ""};
        swiper = {temp: [], cloud: []};
        detail = {temp: [], cloud: []};
        the.setData({
          cover: cover,
          swiper: swiper,
          detail: detail,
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
    let index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: detail.temp[index],
      urls: detail.temp
    })
  },

  // 预览轮播图片
  previewSwiper: function (e) {
    let index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: swiper.temp[index],
      urls: swiper.temp
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
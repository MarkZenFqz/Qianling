// pages/mine/manager/mall/add/add.js
const app = getApp();
const db = wx.cloud.database();
var user = {}
var store
var mall
var cover = {temp: "", cloud: ""};
var swiper = {temp: [], cloud: []};
var detail = {temp: [], cloud: []};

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
    // 获取店铺
    db.collection("mall").doc(options.scene).get({
      success(res){
        mall = res.data
        db.collection("store").doc(mall.store).get({
          success(to){
            store = to.data
            cover = {temp: mall.cover, cloud: ""};
            swiper = {temp: mall.swiper, cloud: []};
            detail = {temp: mall.detail, cloud: []};
            the.setData({
              store: store,
              mall: mall,
              cover: {temp: mall.cover, cloud: ""},
              swiper: {temp: mall.swiper, cloud: []},
              detail: {temp: mall.detail, cloud: []},
            })
            for (let i=0; i<store.classify.length; i++){
              if (store.classify[i]==mall.classify){
                index = i
                the.setData({
                  index: i
                })
                break;
              }
            }
          }
        })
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
        the.setData({
          cover: cover
        })
        wx.cloud.uploadFile({
          cloudPath: "cover/"+store._id+0+".jpg",
          filePath: cover.temp,
        })
      }
    })
  },

  /**
   * 选择详情图片
   */
  upDetail: function (index) {
    let the = this;
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        detail.temp[index] = res.tempFilePaths[0] //images是一个数组
        the.setData({
          detail: detail
        })
        console.log(detail.temp[index])
        wx.cloud.uploadFile({
          cloudPath: "detail/"+store._id+index+".jpg",
          filePath: detail.temp[index],
        })
      },
    })
  },

  /**
   * 选择轮播图片
   */
  upSwiper: function (index) {
    let the = this;
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        swiper.temp[index] = res.tempFilePaths[0] //images是一个数组
        the.setData({
          swiper: swiper
        })
        wx.cloud.uploadFile({
          cloudPath: "swiper/"+store._id+index+".jpg",
          filePath: swiper.temp[index],
        })
      },
    })
  },

  /* 发布 */
  formSubmit: function (e) {
    let the = this;
    // 需要将图片存入到图片库中
		let one = "u4tC6T27q9QcAmcbiL25jvaPEe4xBYV1XSBUYZSO-N0" // 订单提醒
    wx.requestSubscribeMessage({tmplIds: [one]})
    wx.showLoading({
      title: '修改中',
    })
    the.data.name = e.detail.value.name;
    the.data.price = e.detail.value.price;
    the.data.original = e.detail.value.original;
    the.data.total = e.detail.value.total;
    if (cover.temp.length > 0) {
      if (detail.temp.length > 0) {
        if (swiper.temp.length > 0) {
          if (the.data.name.length > 0) {
            if (the.data.price.length > 0) {
              if (the.data.total.length > 0) {
                the.saveDataToServer();
              } else {
                wx.showModal({content: '请输入库存'})
                wx.hideLoading()
              }
            } else {
              wx.showModal({content: '请输入商品积分'})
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
    var the = this
    db.collection('mall').doc(mall._id).update({
      data: {
        classify: store.classify[the.data.index],
        name: the.data.name,
        price: Number(the.data.price),
        original: Number(the.data.original),
        total: Number(the.data.total),
        state: "已上架",
      }, success: function () {
        // 清空数据
        cover = {temp: "", cloud: ""};
        swiper = {temp: [], cloud: []};
        detail = {temp: [], cloud: []};
        the.setData({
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
        })
        wx.showToast({
          title: '修改成功',
        })
        setTimeout(() => {
          wx.navigateBack({
            delta: 1,
          })
        }, 500);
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
    let the = this
    var index = e.currentTarget.dataset.index;
    wx.showActionSheet({
      itemList: ["修改封面","预览封面"],
      success: (result) => {
        if (result.tapIndex==0){
          the.upDetail(index)
        } else if (result.tapIndex==1){
          wx.previewImage({
            current: detail.temp[index],
            urls: detail.temp
          })
        }
      }
    })
  },

  // 预览轮播图片
  previewSwiper: function (e) {
    let the = this
    var index = e.currentTarget.dataset.index;
    wx.showActionSheet({
      itemList: ["修改封面","预览封面"],
      success: (result) => {
        if (result.tapIndex==0){
          the.upSwiper(index)
        } else if (result.tapIndex==1){
          wx.previewImage({
            current: swiper.temp[index],
            urls: swiper.temp
          })
        }
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
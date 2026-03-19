// pages/my/shop/shop.js
const app = getApp()
const db = wx.cloud.database()
let classify = []

Page({

	data: {
    choose_classify: "全部"
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    wx.hideShareMenu()
    the.get_mall()
    db.collection("classify").orderBy("date","desc").get({
      success(res){
        classify = res.data
        the.setData({
          classify: classify
        })
      }
    })
  },
  
  // 获取宝贝列表
  get_mall(){
    let the = this
    if (the.data.choose_classify=="全部"){
      db.collection("mall").limit(20).orderBy("light_date","desc").get({
        success(res){
          the.setData({
            mall: res.data
          })
        }
      })
    } else {
      db.collection("mall").where({classify: the.data.choose_classify}).limit(20).orderBy("light_date","desc").get({
        success(res){
          the.setData({
            mall: res.data
          })
        }
      })
    }
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    let the = this
    if (the.data.choose_classify=="全部"){
      db.collection("mall").skip(the.data.mall.length).limit(20).orderBy("light_date","desc").get({
        success(res){
          if (res.data.length>0){
            the.data.mall = the.data.mall.concat(res.data)
            the.setData({
              mall: the.data.mall
            })
          }
        }
      })
    } else {
      db.collection("mall").skip(the.data.mall.length).where({classify: the.data.choose_classify}).limit(20).orderBy("light_date","desc").get({
        success(res){
          if (res.data.length>0){
            the.data.mall = the.data.mall.concat(res.data)
            the.setData({
              mall: the.data.mall
            })
          }
        }
      })
    }
  },

  // 添加分类
  add_classify(){
    let the = this
    wx.showModal({
      editable: true,
      placeholderText: '分类名（4字）',
      showCancel: true,
      title: '添加分类',
      success: (result) => {
        if (result.confirm){
          if (result.content.length<5 && result.content.length>0){
            db.collection("classify").add({
              data: {
                classify: result.content
              }, success(){
                wx.showToast({
                  title: '添加成功',
                })
                classify.push({clasify: result.content})
                the.setData({
                  classify: classify
                })
              }
            })
          }
        }
      }
    })
		let one = "u4tC6T27q9QcAmcbiL25jvaPEe4xBYV1XSBUYZSO-N0" // 订单提醒
    wx.requestSubscribeMessage({tmplIds: [one]})
  },

  // 更多：上下架商品、编辑、删除商品
  more(e){
    let the = this
    let index = e.currentTarget.dataset.index
    let state = the.data.mall[index].state
    let id = the.data.mall[index]._id
    let itemList = ["浏览商品","下架商品","编辑商品","删除商品"]
    if (state=="已下架"){
      itemList = ["浏览商品","上架商品","编辑商品","删除商品"]
    }
    wx.showActionSheet({
      itemList: itemList,
      success: (result) => {
        if (result.tapIndex==0){
          wx.navigateTo({
            url: '/pages/bookmark/mall/detail/detail?scene='+id,
          })
        } else if (result.tapIndex==1){
          if (state==="已上架"){
            db.collection("mall").doc(id).update({
              data: {
                state: "已下架"
              }, success(){
                the.data.mall[index].state = "已下架"
                the.setData({
                  mall: the.data.mall
                })
              }
            })
          } else if (state==="已下架") {
            db.collection("mall").doc(id).update({
              data: {
                state: "已上架"
              }, success(){
                the.data.mall[index].state = "已上架"
                the.setData({
                  mall: the.data.mall
                })
              }
            })
          }
        } else if (result.tapIndex==2){
          onshow = true
          wx.navigateTo({
            url: '/pages/my/manager/shop/edit/edit?scene='+id,
          })
        } else if (result.tapIndex==3){
          wx.showModal({
            confirmColor: '#ff2d2d',
            confirmText: '删除',
            content: '你将删除该商品？',
            showCancel: true,
            title: '提示',
            success: (result) => {
              if (result.confirm){
                wx.showLoading({
                  title: '删除中'
                })
                wx.cloud.deleteFile({
                  fileList: [the.data.mall[index].cover],
                })
                wx.cloud.deleteFile({
                  fileList: the.data.mall[index].detail,
                })
                wx.cloud.deleteFile({
                  fileList: the.data.mall[index].swiper,
                  success: function () {
                    db.collection("mall").doc(id).remove({
                      success() {
                        the.data.mall.splice(index, 1)
                        the.setData({
                          mall: the.data.mall
                        })
                        wx.showToast({
                          title: '删除成功'
                        })
                      }
                    })
                  }
                })
              }
            }
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    let the = this
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let the = this
    the.get_mall()
  },

  // 添加商品
  add(){
    wx.navigateTo({
      url: '../shop/add/add',
    })
    let one = "u4tC6T27q9QcAmcbiL25jvaPEe4xBYV1XSBUYZSO-N0" // 订单提醒
    wx.requestSubscribeMessage({tmplIds: [one]})
  },

  // 选择分类
  choose(e){
    this.setData({
      choose_classify: e.currentTarget.dataset.item
    })
		let one = "u4tC6T27q9QcAmcbiL25jvaPEe4xBYV1XSBUYZSO-N0" // 订单提醒
    wx.requestSubscribeMessage({tmplIds: [one]})
    this.get_mall()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
  }
})
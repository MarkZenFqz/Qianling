// pages/help/mall/mall.js
const app = getApp()
const db = wx.cloud.database()
const _ = db.command
var search_input = ""
let user
let bank

Page({

  /**
   * 页面的初始数据
   */
  data: {
    mall: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    search_input = ""
    db.collection("user").get({
      success(res){
        user = res.data[0]
        db.collection("bank").where({_openid: user._openid}).get({
          success(to){
            bank = to.data[0]
            console.log("积分", bank)
            the.setData({
              bank: bank
            })
          }
        })
      }
    })
    the.search()
  },

  // 搜索
  search(e){
    let the = this
    if (e && e.detail.value){
      search_input = e.detail.value
      db.collection("mall").where({name:  db.RegExp({regexp: search_input,options: "i",}), state: "已上架"}).get({
        success(res){
          if (res.data.length>0){
            the.setData({
              mall: res.data
            })
          } else {
            the.setData({
              mall: []
            })
          }
        }
      })
    } else {
      db.collection("mall").where({state: "已上架"}).get({
        success(res){
          if (res.data.length>0){
            the.setData({
              mall: res.data,
            })
          } else {
            the.setData({
              mall: []
            })
          }
        }
      })
    }
  },

  // 进入我的订单
  order(){
    wx.navigateTo({
      url: '/pages/bookmark/mall/order/order?scene='+user._openid,
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    let the = this
    if (search_input){
      db.collection("mall").where({name:  db.RegExp({regexp: search_input,options: "i",}), state: "已上架"}).skip(the.data.mall.length).get({
        success(res){
          if (res.data.length>0){
            the.data.mall =  the.data.mall.concat(res.data)
            the.setData({
              mall: res.data
            })
          } else {
            wx.showToast({
              title: '已加载全部',
              duration: 1500,
              icon: "none"
            })
          }
        }
      })
    } else {
      db.collection("mall").where({state: "已上架"}).skip(the.data.mall.length).get({
        success(res){
          if (res.data.length>0){
            the.data.mall =  the.data.mall.concat(res.data)
            the.setData({
              mall: res.data
            })
          } else {
            wx.showToast({
              title: '已加载全部',
              duration: 1500,
              icon: "none"
            })
          }
        }
      })
    }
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
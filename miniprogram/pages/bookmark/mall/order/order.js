// pages/help/mall/order/order.js
const db = wx.cloud.database()
let user
Page({

  /**
   * 页面的初始数据
   */
  data: {
    order: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("user").get({
      success(to){
        user = to.data[0]
        the.get_order()
      }
    })
  },

  // 获取订单信息
  get_order(){
    let the = this
    db.collection("order").where({_openid: user._openid}).orderBy("date","desc").skip(the.data.order.length).get({
      success(res){
        if (res.data.length>0){
          the.data.order = the.data.order.concat(res.data)
          the.setData({
            order: the.data.order
          })
        }
      }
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
    this.get_order()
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
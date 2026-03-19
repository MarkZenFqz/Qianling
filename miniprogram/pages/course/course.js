// pages/home/detail/detail.js
const db = wx.cloud.database()
const _ = db.command
let user
Page({

  /**
   * 页面的初始数据
   */
  data: {
    course: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("user").get({
      success(res){
        user = res.data[0]
        the.setData({
          user: user
        })
        the.get_course()
      }
    })
  },

  // 获取订单
  get_course(){
    let the = this
    db.collection("course_order").where(_.or([{_openid: user._openid}, {teacher:{_openid: user._openid}}])).orderBy("date","desc").skip(the.data.course.length).get({
      success(res){
        if (res.data.length>0){
          the.data.course = the.data.course.concat(res.data)
          the.setData({
            course: the.data.course
          })
        } else {
          the.setData({
            course: []
          })
        }
      }
    })
  },

  // 拨打电话
  call(e){
    let the = this
    wx.makePhoneCall({
      phoneNumber: the.data.course[e.currentTarget.dataset.index].user.phone,
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    let the = this
    // 获取名师家教
    db.collection("teacher").where({famous: true, state: "通过"}).orderBy("recommend","desc").get({
      success(res){
        the.setData({
          famous: res.data
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let the = this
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
    this.get_course()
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
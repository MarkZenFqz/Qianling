// pages/order/detail/detail.js
const db = wx.cloud.database()
let user
let course
Page({

  /**
   * 页面的初始数据
   */
  data: {
    chat: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("user").get({
      success(res){
        user = res.data[0]
      }
    })
    db.collection("course_order").doc(options.scene).get({
      success(res){
        course = res.data
        the.setData({
          course: course
        })
        the.get_levae()
      }
    })
  },

  // 获取页面留言
  get_levae(){
    let the = this
    db.collection("chat").orderBy("date","desc").skip(the.data.chat).get({
      success(res){
        if (res.data.length>0){
          the.data.chat = the.data.chat.concat(res.data)
          the.setData({
            chat: the.data.chat
          })
        }
      }
    })
  },

  // 申请退款（取消订单），需要老师审核
  refund_apply(){
    let the = this
    wx.showModal({
      confirmText: "提交",
      editable: true,
      placeholderText: '请输入申请理由',
      showCancel: true,
      title: '填写理由',
      success: (result) => {
        if (result.confirm){
          if (result.content.length>10){
            db.collection("course_order").doc(course._id).update({
              data: {
                apply: result.content,
                refund: false,
                refund_apply: true,
              }, success(){
                wx.showToast({
                  title: '提交成功',
                })
                course.apply = result.content
                course.refund = false
                course.refund_apply = true
                the.setData({
                  course: course
                })
              }
            })
          } else {
            wx.showToast({
              title: '至少十个字',
              duration: 2500,
              icon: "error"
            })
          }
        }
      }
    })
  },

  // 取消退款申请
  cancel_apply(){
    let the = this
    db.collection("course_order").doc(course._id).update({
      data: {
        refund_apply: false,
      }, success(){
        wx.showToast({
          title: '提交成功',
        })
        course.refund_apply = true
        the.setData({
          course: course
        })
      }
    })
  },

  // 发表留言，暂时不做图片留言
  submit(e){
    let the = this
    let content = e.detail.value.content
    let date = new Date()
    if (content.length>0){
      // 先显示文字，然后进行文本过滤
      let temp = {
        user: user,
        content: content,
        time_date: date.getFullYear()+"/"+(date.getMonth()+1)+"/"+date.getDate(),
        time_day: date.getHours()+":"+date.getMinutes(),
        date: date,
      }
      the.data.chat.unshift(temp)
      // 文本过滤
    }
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
    the.get_levae()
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
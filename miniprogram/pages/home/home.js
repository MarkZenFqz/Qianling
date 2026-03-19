// pages/home/home.js
const db = wx.cloud.database()
const _ = db.command
var user = {}

Page({

  /**
   * 页面的初始数据
   */
  data: {
    discipline: ["语文", "数学", "英语", "物理", "化学", "生物", "政治", "历史", "地理", "艺术"],
    teacher: [],
    location_range: ["全贵阳","南明区","云岩区","花溪区","乌当区","白云区","观山湖区","清镇市","贵安区","双龙区","开阳县","息烽县","修文县",],
    location: "全贵阳"
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("user").get({
      success(res){
        if (res.data.length>0){
          user = res.data[0]
        }
      }
    })
    // 获取全贵阳家教
    the.get_teacher_all()
  },

  // 切换地区
  location(e){
    let the = this
    let index = e.detail.value
    if (the.data.location_range[index] != the.data.location){
      the.setData({
        location: the.data.location_range[index],
        teacher: []
      })
      if (the.data.location_range[index] == "全贵阳"){
        the.get_teacher_all()
      } else {
        the.get_teacher()
      }
    }
  },

  // 获取全贵阳家教
  get_teacher_all(){
    let the = this
    db.collection("teacher").where({state: "通过"}).orderBy("recommend","desc").skip(the.data.teacher.length).get({
      success(res){
        if (res.data.length>0){
          the.data.teacher = the.data.teacher.concat(res.data)
          the.setData({
            teacher: the.data.teacher
          })
        }
      }
    })
  },

  // 获取分类家教
  get_teacher(){
    let the = this
    db.collection("teacher").where({course_range: _.in([the.data.location, "全贵阳"]), state: "通过"}).orderBy("recommend","desc").skip(the.data.teacher.length).get({
      success(res){
        console.log("获取", res)
        if (res.data.length>0){
          the.data.teacher = the.data.teacher.concat(res.data)
          the.setData({
            teacher: the.data.teacher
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

  // 进入商城
  mall(){
    wx.navigateTo({
      url: '/pages/bookmark/mall/mall',
    })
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
    if (the.data.location=="全贵阳"){
      the.get_teacher_all()
    } else {
      the.get_teacher()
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
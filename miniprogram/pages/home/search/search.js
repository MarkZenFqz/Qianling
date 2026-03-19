// pages/home/search/search.js
const db = wx.cloud.database()
const _ = db.command
let user = {}
let search_input = ""

Page({

  /**
   * 页面的初始数据
   */
  data: {
    focus: false,
    discipline: ["小学数学", "初中英语", "吉他", "书法", "贵州大学", "博士研究生", "硕士研究生", "高中物理", "国画", "素描",],
    teacher: []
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
    if (options.scene){
      search_input = options.scene
      the.setData({
        search_input: search_input
      })
      the.get_teacher()
    } else {
      the.setData({
        focus: true
      })
    }
  },

  // 切换分类
  switch(e){
    let the = this
    search_input = e.currentTarget.dataset.current
    the.setData({
      search_input: search_input,
      teacher: []
    })
    the.get_teacher()
  },

  // 获取搜索内容
  search(e){
    let the = this
    search_input = e.detail.value
    the.setData({
      search_input: search_input,
      teacher: []
    })
    if (search_input.length>0){
      the.get_teacher()
    }
  },

  // 获取分类家教
  get_teacher(){
    let the = this
    db.collection("teacher").where({search_text: db.RegExp({regexp: search_input, options: "i",}), state: "通过"}).orderBy("recommend","desc").skip(the.data.teacher.length).get({
      success(res){
        if (res.data.length>0){
          the.data.teacher = the.data.teacher.concat(res.data)
          the.setData({
            teacher: res.data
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
    this.get_teacher()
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
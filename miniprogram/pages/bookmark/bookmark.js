// pages/bookmark/bookmark.js
const db = wx.cloud.database()
let user
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bookmark: [],
    label: ["博士研究生", "广州大学", "江苏大学", "西南大学", "南京师范大学", "硕士研究生", "钢琴", "贵州大学", "英语", "日语", "小学数学", "贵州师范大学", "贵州医科大学", "初中", "高中", "高考作文", "高中物理", "贵州中医药大学", "贵州民族大学", "书法", "艺术绘画", "艺术吉他", "贵州财经大学家教", "舞蹈", "高中生物"]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let the = this
  },

  // 获取收藏书签
  get_bookmark(){
    let the = this
    db.collection("user").get({
      success(res){
        user = res.data[0]
      }
    })
    db.collection("bookmark").orderBy("date","desc").skip(the.data.bookmark.length).get({
      success(res){
        if (res.data.length>0){
          the.data.bookmark = the.data.bookmark.concat(res.data)
          the.setData({
            bookmark: the.data.bookmark
          })
        } else {
          the.setData({
            book_mark: []
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.get_bookmark()
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    let the = this
    the.get_bookmark()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      path: "/pages/home/login/login?target=/pages/home/home&scene="+user._openid+"&share_openid="+user._openid,
      imageUrl: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/素材/share.jpg",
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
  }
})
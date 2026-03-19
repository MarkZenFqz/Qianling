// pages/My/set/help/help.js
const db = wx.cloud.database()
const _ = db.command
let user
let skip = 0

Page({

  /**
   * 页面的初始数据
   */
  data: {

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
    // db.collection("teacher").where({course: true}).skip(skip).get({
    //   success(res){
    //     let temp = res.data
    //     let length = temp.length
    //     let temp_range = []
    //     for (let i=0; i<length; i++){
    //       console.log("第一个", temp)
    //       db.collection("course").where({_openid: temp[i]._openid}).get({
    //         success(to){
    //           for (let j=0; j<to.data.length; j++){
    //             console.log("第二个", to.data)
    //             temp_range = temp_range.concat(to.data[i].range)
    //             if (to.data.length<=j+1){
    //               console.log("第三个", temp_range)
    //               db.collection("teacher").doc(temp[i]._id).update({
    //                 data: {
    //                   course_range: temp_range
    //                 }
    //               })
    //             }
    //           }
              
    //         }
    //       })
    //     }
    //   }
    // })
    // db.collection("course").where({range: _.in(["贵阳主城区"])}).get({
    //   success(to){
    //     let temp = to.data
    //     let length = temp.length
    //     for (let j=0; j<length; j++){
    //       let temp_range = []
    //       console.log("第二个", temp)
    //       for(let i=0; i<temp[j].range.length; i++){
    //         if (temp[j].range[i] != "贵阳主城区"){
    //           temp_range.push(temp[j].range[i])
    //         }
    //         if (temp[j].range.length<=i+1){
    //           temp_range = temp_range.concat(["云岩区","南明区"])
    //           console.log("第三个", temp_range)
    //           db.collection("teacher").doc(temp[j].teacher._id).update({
    //             data: {
    //               course_range: temp_range,
    //             }
    //           })
    //           db.collection("course").doc(temp[i]._id).update({
    //             data: {
    //               range: temp_range,
    //             }
    //           })
    //         }
    //       }
    //     }
    //   }
    // })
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
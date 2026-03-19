// pages/my/my.js
const db = wx.cloud.database()
let user
let bank
let teacher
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
  },

  // 选中头像
  onChooseAvatar(e) {
    let the = this
    the.setData({
      avatarUrl: e.detail.avatarUrl
    })
    wx.cloud.uploadFile({
      cloudPath: "头像/"+user._openid+".png",
      filePath: the.data.avatarUrl,
    })
    db.collection("user").doc(user._id).update({
      data: {
        avatarUrl: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/头像/"+user._openid+".png",
      }, success(){
        user.avatarUrl = the.data.avatarUrl
        the.setData({
          user: user
        })
      }
    })
  },

  // 修改昵称
  name(){
    let the = this
    wx.showModal({
      editable: true,
      placeholderText: '输入昵称',
      showCancel: true,
      title: '昵称',
      success: (result) => {
        if (result.content){
          db.collection("user").doc(user._id).update({
            data: {
              Name: result.content
            }, success(){
              user.Name = result.content
              the.setData({
                user: user
              })
            }
          })
        }
      }
    })
  },
  
  // 点击更多
  more(){
    let the = this
    if (user.manager) {
      wx.showActionSheet({
        itemList: ["家教入驻申请审核", "课程订单管理"],
        success: (result) => {
          if (result.tapIndex==0){
            wx.navigateTo({
              url: '/pages/my/manager/teacher/teacher',
            })
          } else if (result.tapIndex==1){
            wx.navigateTo({
              url: '/pages/my/manager/order/order',
            })
          }
        }
      })
    } else {
      db.collection("teacher").where({_openid: user._openid}).get({
        success(to){
          if (to.data.length>0){
            teacher = to.data[0]
            wx.navigateTo({
              url: '/pages/my/teacher/teacher?scene='+teacher._id,
            })
          } else {
            wx.showActionSheet({
              itemList: ["家教入驻"],
              success: (result) => {
                if (result.tapIndex==0){
                  wx.navigateTo({
                    url: '/pages/my/teacher/settle/settle',
                  })
                }
              }
            })
          }
        }
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let the = this
    db.collection("user").get({
      success(res){
        user = res.data[0]
        db.collection("bank").where({_openid: user._openid}).get({
          success(to){
            bank = to.data[0]
            the.setData({
              bank: bank,
              user: user
            })
          }
        })
        db.collection("teacher").where({_openid: user._openid}).get({
          success(to){
            if (to.data.length>0){
              teacher = to.data[0]
              the.setData({
                teacher: teacher
              })
            } else {
              the.setData({
                teacher: false
              })
            }
          }
        })
      }
    })
  },

  // 用户点击积分
  integral(){
    let the = this
    wx.showModal({
      confirmText: '商城',
      content: "获得方法：邀请新用户、课程完结以后对家教有效评分、举报家教线下收费",
      title: '积分',
      success: (result) => {
        if (result.confirm){
          wx.navigateTo({
            url: '/pages/bookmark/mall/mall',
          })
        }
      }
    })
  },

	// 获取手机号码
	async getPhoneNumber(res) {
		let the = this
    const errMsg = res.detail.errMsg
    if (errMsg != "getPhoneNumber:ok"){
      wx.showToast({
        title: '授权失败',
        icon: 'error'
      })
      return
    }
    const cloudId = res.detail.cloudID
    const cloudIdList = [cloudId]
    wx.showLoading({
      title: '获取中',
      mask: true
    })
    const cloudFunRes = await wx.cloud.callFunction({
      name: "getPhone",
      data: {
        cloudIdList
      }
    })
    const jsonStr = cloudFunRes.result.dataList[0].json
    const jsonData = JSON.parse(jsonStr)
    const phoneNumber = jsonData.data.phoneNumber
    db.collection("user").doc(user._id).update({
      data: {
        phone: phoneNumber
      }, success(){
        user.phone = phoneNumber
        the.setData({
          user: user
        })
      }
    })
    wx.hideLoading()
  },

  // 点击版本号，进入管理中心
  version(){
    if (user.manager){
      wx.navigateTo({
        url: '/pages/my/manager/manager',
      })
    }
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
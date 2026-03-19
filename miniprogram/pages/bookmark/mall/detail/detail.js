// pages/help/mall/detail/detail.js
const db = wx.cloud.database()
let mall
let user
let bank
Page({

  /**
   * 页面的初始数据
   */
  data: {
    show_spring: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("mall").doc(options.scene).get({
      success(res){
        mall = res.data
        the.setData({
          mall: mall
        })
      }
    })
    // 获取用户数据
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
      }
    })
  },

  // 立即兑换
  spring(){
    let the = this
    the.setData({
      show_spring: true
    })
  },

  // 关闭兑换
  close_spring(){
    let the = this
    the.setData({
      show_spring: false
    })
  },

  // 修改收货人昵称
  edit_name(){
    let the = this
    wx.showModal({
      content: user.Name,
      editable: true,
      placeholderText: '请输入收货人姓名',
      title: '请输入收货人',
      success: (result) => {
        if (result.confirm && result.content.length>0){
          user.Name = result.content
          the.setData({
            user: user
          })
          db.collection("user").doc(user._id).update({
            data:  {
              Name: result.content
            }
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
      the.setData({
        load: false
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
    user.phone = phoneNumber
    the.setData({
      user: user
    })
    wx.hideLoading()
    the.addUser(phoneNumber)
  },

  // 修改个人资料中的电话号码
  addUser(event){
    db.collection("user").doc(user._id).update({
      data:  {
        phone: event
      }
    })
  },

  // 修改收货地址
  city(e){
    let the = this
    user.address.city = e.detail.value
    the.setData({
      user: user
    })
    db.collection("user").doc(user._id).update({
      data:  {
        address: {
          city: e.detail.value
        }
      }
    })
  },

  // 修改地址
  edit_shipping(){
    let the = this
    wx.showModal({
      content: user.address.shipping,
      editable: true,
      placeholderText: '请输入详细地址',
      title: '请输入详细地址',
      success: (result) => {
        if (result.confirm && result.content.length>0){
          user.address.shipping = result.content
          the.setData({
            user: user
          })
          db.collection("user").doc(user._id).update({
            data:  {
              address: {
                shipping: result.content
              }
            }
          })
        }
      }
    })
  },

  // 确认兑换
  pay(){
    let the = this
    if (user.Name){
      if (user.phone){
        if (user.address.city.length>0){
          if (user.address.shipping){
            db.collection("user").doc(user._id).get({
              success(res){
                user = res.data
                if (bank.integral>=mall.price){
                  the.add_order()
                } else {
                  wx.showToast({
                    title: '你的积分不足',
                    icon: "error"
                  })
                }
              }
            })
          } else {
            wx.showToast({
              title: '请填写详细地址',
              duration: 1000,
              icon: "none"
            })
            the.edit_shipping()
          }
        } else {
          wx.showToast({
            title: '请填写收货地址',
            icon: "none"
          })
        }
      } else {
        wx.showToast({
          title: '请填授权联系电话',
          icon: "none"
        })
      }
    } else {
      wx.showToast({
        title: '请填写收货人',
        duration: 1000,
        icon: "none"
      })
      the.edit_name()
    }
  },

  // 减少积分并生成订单
  add_order(){
    let the = this
    db.collection("bank").doc(bank._id).update({
      data: {
        integral: Math.floor((Number(bank.integral) - Number(mall.price)))
      }, success(){
        let date = new Date()
        db.collection("order").count({
          success(res){
            let order_id = date.getFullYear()+""+(date.getMonth()+1)+date.getDate()+(res.total+1)
            db.collection("order").add({
              data: {
                user: user,
                mall: mall,
                date: new Date(),
                state: "待发货",
                order_id: order_id,
                integral: mall.price,
              },success(){
                wx.showToast({
                  title: '兑换成功',
                })
                setTimeout(() => {
                  wx.redirectTo({
                    url: '../order/order',
                  })
                }, 1000);
              }
            })
          }
        })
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

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      path: "/pages/home/login/login?target=/pages/bookmark/mall/detail/detail&scene="+mall._id+"&share_openid="+user._openid,
      imageUrl: mall.cover,
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
  }
})
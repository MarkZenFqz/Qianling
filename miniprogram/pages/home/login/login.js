// pages/mine/login/login.js，没有任何一个用户是不经过login，来带走YaoID和上传基础user的
const db = wx.cloud.database()
const app = getApp()
let height
let user
// 路径、传值、分享id三者并存
let target
let scene
let share_openid = false
Page({

  /**
   * 页面的初始数据
   */
  data: {
    height: "",
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this;
    target = ""
    scene = ""
    share_openid = ""
    wx.hideShareMenu()
    if (options.target){
      target = options.target  // 存在页面路径（只有家教页面存在）
      scene = options.scene  // 存在页面路径代入数据
      share_openid = options.share_openid // 存在页面路径代入数据
    }
    the.get_user()
  },

  // 获取用户信息，如果获取成功则跳转至home，如果获取失败则显示进入
  get_user(){
    let the = this
    db.collection("user").get({
      success(res){
        if (res.data.length>0){
          db.collection("bank").where({_openid: res.data[0]._openid}).get({
            success(to){
              if (to.data.length>0){
                if (target){
                  wx.reLaunch({
                    url: target+'?scene='+scene,
                  })
                } else {
                  wx.switchTab({
                    url: '/pages/home/home',
                  })
                }
              } else {
                let date = new Date()
                db.collection("bank").add({
                  data: {
                    money: 0,
                    integral: 0,
                    date: date
                  }, success(){
                    if (target){
                      wx.reLaunch({
                        url: target+'?scene='+scene,
                      })
                    } else {
                      wx.switchTab({
                        url: '/pages/home/home',
                      })
                    }
                  }
                })
              }
            }
          })
        } else {
          // 没有用户数据
          the.login()
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    let the = this;
    wx.getSystemInfo({
      success: function(res) {
        the.setData({
          height: res.windowHeight,
        })
        height = res.windowHeight
        the.animation = wx.createAnimation()
        // 移动动画 第一个数表示运动到什么位置，
        the.animation.translateY(-(3.1*height/5), 5).step()
        the.setData({
          animation: the.animation.export()
        })
      }
    })
    // 逐渐显示
    for(let i=0; i<5; i=i+0.3) {
      setTimeout(() => {
        the.setData({
          opacity: i
        })
      }, 500 * i);
    }
  },

  // 完成选择，并登录
  login(){
    let the = this
    db.collection("user").add({
      data: {
        Name: "",
        avatarUrl: "",
        grade: {
          year: "",
          mate: "",
          grade: "",
        },
        address: {
          city: [],  // 所在城市
          shipping: "",  // 购物收货地址
        },
        money: 0,
        blacklist: [],
        birthday: {year:2022,month:1,day:1,zodiac:"公历",age: 0},
        phone: "",  // 电话
        other: {
          addTime: new Date(),
          access: 0,
          vip: Number(new Date().getTime() + 259200000), // vip到期时间为当前
        },
        intro: "",
        views: [],  // 经常浏览的标签
        real_name: {pass:"",name: "", id: "",image:""}, // 真实姓名和身份证号
        following_date: new Date(),
        label: [],  // 关注的标签
        notice_date: new Date(),
        recommend_date: new Date(),
        message_date: new Date(),
        follow: false,  // true允许关注我，false添加成好友
        message: "所有人",  // 允许谁私信
        looking: "所有人",      // 谁可以看我的内容
        book_number: 1,
        gender: "",
        share_openid: share_openid,
      }, success(){
        let date = new Date()
        db.collection("bank").add({
          data: {
            money: 0,
            integral: 0,
            date: date
          }, success(){
            if (target){
              db.collection("bank").where({_openid: share_openid}).get({
                success(res){
                  if (res.data.length>0){  // 有邀请者
                    let random = Math.floor(Math.random()*5)
                    db.collection("bank").doc(res.data[0]._id).update({
                      data: {
                        integral: Math.floor(Number(res.data[0].integral) + random)
                      }, success(){
                        db.collection("share").add({
                          data: {
                            integral: random,
                            total: Math.floor(Number(res.data[0].integral) + random),
                            date: date,
                            year_monet_day: date.getFullYear()+"/"+(date.getMonth()+1)+"/"+date.getDate(),
                            time: date.getHours() + ":" + date.getMinutes()
                          }, success(){
                            wx.reLaunch({
                              url: target+'?scene='+scene,
                            })
                          }
                        })
                      }
                    })
                  } else {
                    wx.reLaunch({
                      url: target+'?scene='+scene,
                    })
                  }
                }
              })
            } else {
              wx.switchTab({
                url: '/pages/home/home',
              })
            }
          }
        })
      }
    })
  }

})
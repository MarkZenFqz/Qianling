// pages/my/teacher/add/add.js
const db = wx.cloud.database();
var user = {}
var teacher
let ymd
let date
let stamp
let range = []

Page({

  /**
   * 页面的初始数据
   */
  data: {
    day_array: ["星期日","星期一","星期二","星期三","星期四","星期五","星期六"],
    address: ["全贵阳","南明区","花溪区","云岩区","乌当区","白云区","观山湖区","贵安区","双龙区","开阳县","息烽县","修文县","清镇市"],
    range: [],
    start: "10:00",
    end: "22:00"
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    wx.hideShareMenu()
    range = []
    date = new Date()
    // 获取用户数据和教师数据
    db.collection("user").get({
      success(res){
        user = res.data[0]
        db.collection("teacher").where({_openid: user._openid}).get({
          success(to){
            teacher = to.data[0]
          }
        })
      }
    })
  },

  // 获取星期几输入
  day(e){
    let the = this
    let index = Number(e.detail.value)
    db.collection("course").where({_openid: user._openid, day: the.data.day_array[index]}).count({
      success(res){
        if (res.total>0){
          wx.showModal({content: '已存在'+the.data.day_array[index]+"课表"})
        } else {
          the.setData({
            day: the.data.day_array[index]
          })
          let day = date.getDay()
          stamp = date.getTime()
          if (day >= index){
            stamp = stamp + 86400000*(7-day+index)
          } else {
            stamp = stamp + 86400000*(index-day)
          }
          ymd = new Date(stamp).getFullYear()+"/"+(new Date(stamp).getMonth()+1)+"/"+new Date(stamp).getDate()
        }
      }
    })
  },

  // 获取开始时间输入
  start(e){
    let the = this
    the.setData({
      start: e.detail.value
    })
  },

  // 获取结束时间输入
  end(e){
    let the = this
    the.setData({
      end: e.detail.value
    })
  },

  // 添加范围
  range(e){
    let the = this
    let index = e.detail.value
    range.push(the.data.address[index])
    the.setData({
      range: range
    })
  },

  // 删除范围
  del_range(e){
    let the = this
    let index = e.currentTarget.dataset.index
    wx.showModal({
      confirmColor: '#ff0000',
      confirmText: '删除',
      content: '是否删除 '+range[index]+" 范围",
      success: (result) => {
        if (result.confirm){
          range.splice(index,1)
          the.setData({
            range: range
          })
        }
      }
    })
  },

  /* 发布 */
  formSubmit: function (e) {
    let the = this;
    wx.showLoading({
      title: '提交中',
    })
    the.setData({
      load: true
    })
    the.data.start = e.detail.value.start;
    the.data.end = e.detail.value.end;
    if (the.data.day) {
      if (the.data.start) {
        if (the.data.end) {
          if (range.length>0) {
            if (range.length<2 && range[0] != "全贵阳") {
              wx.hideLoading()
              wx.showModal({
                cancelColor: '#ff0000',
                cancelText: '就这样吧',
                confirmColor: '#1CCC89',
                confirmText: '再添加个',
                content: '家教范围可以添加多个地方哦！你不是试试吗？',
                showCancel: true,
                title: "提示",
                success: (result) => {
                  if (result.cancel){
                    wx.showLoading({
                      title: '提交中',
                    })
                    the.saveDataToServer()
                  } else if (result.confirm){
                    the.setData({
                      load: false
                    })
                  }
                }
              })
            } else {
              the.saveDataToServer()
            }
          } else {
            wx.showModal({content: '请选择家教范围'})
            wx.hideLoading()
            the.setData({
              load: false
            })
          }
        } else {
          wx.showModal({content: '请选择结束时间'})
          wx.hideLoading()
          the.setData({
            load: false
          })
        }
      } else {
        wx.showModal({content: '请选择开始时间'})
        wx.hideLoading()
        the.setData({
          load: false
        })
      }
    } else {
      wx.showModal({content: '请选择星期几'})
      wx.hideLoading()
      the.setData({
        load: false
      })
    }
  },

  /**
   * 保存到发布集合中
   */
  saveDataToServer: function () {
    var the = this
    db.collection('course').add({
      data: {
        user: user,
        teacher: teacher,
        day: the.data.day,
        time: {
          start: the.data.start,
          end: the.data.end,
        },
        range: range,
        date: new Date(stamp),
        state: "",
        make: false,  // 当前时间是否已经被预约
        Year_month_day: ymd,
        duration: teacher.duration,
        location: teacher.location,
      }, success: function () {
        let course_range = teacher.course_range
        course_range.concat(range)
        db.collection("teacher").doc(teacher._id).update({
          data: {
            course: true,
            course_range: course_range
          }, success(){
            wx.showToast({
              title: '添加成功',
            })
            wx.navigateBack({
              delta: 1,
            })
          }
        })
      }
    })
  },

  // 预览封面图片
  previewCover: function (e) {
    wx.showActionSheet({
      itemList: ["重新选择","预览照片"],
      success: (result) => {
        if (result.tapIndex==0){
          the.upCover()
        } else if (result.tapIndex==1){
          wx.previewImage({
            current: cover.temp,
            urls: [cover.temp]
          })
        }
      }
    })
  },

  // 预览详情图片
  previewDetail: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: detail.temp[index],
      urls: detail.temp
    })
  },

  // 预览身份证图片
  previewstart: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: start.temp[index],
      urls: start.temp
    })
  },

  // 预览身份证图片
  previewTeacher: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: teacer.temp[index],
      urls: teacher.temp
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      path: "/pages/home/login/login?target=/pages/home/home&scene="+user._openid,
      imageUrl: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/素材/share.jpg",
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
  }
})
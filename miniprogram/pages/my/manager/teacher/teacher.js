// pages/my/manager/teaccher/teacher.js
const db = wx.cloud.database()
const _ = db.command
let user
let current = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    teacher: [],
    current: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    current = 0
    wx.hideShareMenu()
    db.collection("teacher").where({state: _.in(["审核中","修改审核中"]), course: true}).count({
      success(to){
        wx.setNavigationBarTitle({
          title: "待审核老师"+to.total,
        })
      }
    })
    the.get_teacher()
  },

  // 切换选择
  switch(e){
    let the = this
    if (e.currentTarget.dataset.current != current){
      current = e.currentTarget.dataset.current
      the.setData({
        current: current,
        teacher: []
      })
      the.get_teacher()
    }
  },

  // 获取老师
  get_teacher(){
    let the = this
    if (current==0){
      db.collection("teacher").where({state: "审核中", course: true}).orderBy("date","desc").skip(the.data.teacher.length).get({
        success(to){
          if (to.data.length>0){
            the.data.teacher = the.data.teacher.concat(to.data)
            the.setData({
              teacher: the.data.teacher
            })
          }
        }
      })
    } else {
      db.collection("teacher").where({state: "修改审核中", course: true}).orderBy("date","desc").skip(the.data.teacher.length).get({
        success(to){
          if (to.data.length>0){
            the.data.teacher = the.data.teacher.concat(to.data)
            the.setData({
              teacher: the.data.teacher
            })
          }
        }
      })
    }
  },

  // 通过
  pass(e){
    let the = this
    let index = e.currentTarget.dataset.index
    let teacher = the.data.teacher[index]
    if (teacher.educational[1].school || teacher.educational[2].school){
      wx.showActionSheet({
        itemList: ["正常通过","设为名师"],
        success: (result) => {
          if (result.tapIndex==0){
            if (teacher.state=="审核中"){
              wx.showModal({
                content: '10',
                editable: true,
                placeholderText: '请输入推荐分',
                showCancel: true,
                title: '推荐分',
                success: (result) => {
                  if (result.confirm && Number(result.content)>0){
                    db.collection("teacher").doc(teacher._id).update({
                      data: {
                        state: "通过",
                        recommend: Number(result.content),
                      }, success(){
                        the.data.teacher.splice(index, 1)
                        the.setData({
                          teacher: the.data.teacher
                        })
                      }
                    })
                  }
                }
              })
            } else {
              db.collection("teacher").doc(teacher._id).update({
                data: {
                  state: "通过",
                }, success(){
                  the.data.teacher.splice(index, 1)
                  the.setData({
                    teacher: the.data.teacher
                  })
                }
              })
            }
          } else if (result.tapIndex==1){
            if (teacher.state=="审核中"){
              wx.showModal({
                content: '10',
                editable: true,
                placeholderText: '请输入推荐分',
                showCancel: true,
                title: '推荐分',
                success: (result) => {
                  if (result.confirm && Number(result.content)>0){
                    db.collection("teacher").doc(teacher._id).update({
                      data: {
                        state: "通过",
                        recommend: Number(result.content),
                        famous: true,
                      }, success(){
                        the.data.teacher.splice(index, 1)
                        the.setData({
                          teacher: the.data.teacher
                        })
                      }
                    })
                  }
                }
              })
            } else {
              db.collection("teacher").doc(teacher._id).update({
                data: {
                  state: "通过",
                  famous: true,
                }, success(){
                  the.data.teacher.splice(index, 1)
                  the.setData({
                    teacher: the.data.teacher
                  })
                }
              })
            }
          }
        }
      })
    } else {
      wx.showModal({
        content: '10',
        editable: true,
        placeholderText: '请输入推荐分',
        showCancel: true,
        title: '推荐分',
        success: (result) => {
          if (result.confirm && Number(result.content)>0){
            db.collection("teacher").doc(teacher._id).update({
              data: {
                state: "通过",
                recommend: Number(result.content),
              }, success(){
                the.data.teacher.splice(index, 1)
                the.setData({
                  teacher: the.data.teacher
                })
              }
            })
          }
        }
      })
    }
  },

  // 不通过
  no_pass(e){
    let the = this
    let index = e.currentTarget.dataset.index
    let teacher = the.data.teacher[index]
    wx.showModal({
      editable: true,
      placeholderText: '正装照片、生活照片、教学理念',
      showCancel: true,
      title: '对老师说的',
      success: (result) => {
        if (result.confirm && result.content.length>0){
          db.collection("teacher").doc(teacher._id).update({
            data: {
              state: result.content,
            }, success(){
              the.data.teacher.splice(index, 1)
              the.setData({
                teacher: the.data.teacher
              })
            }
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
    
  }
})
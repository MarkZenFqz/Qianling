// pages/my/manager/sign/sign.js
const db = wx.cloud.database()
const _ = db.command
let teacher
let search_input = ""
let current = 0
Page({

  /**
   * 页面的初始数据
   */
  data: {
    current: 0,
    placeholder: "请输入用户昵称"
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    the.get_user()
  },

  // 切换搜索
  switch (e) {
    let the = this
    if (current != e.currentTarget.dataset.current) {
      current = e.currentTarget.dataset.current
      if (current == 1 || current == 2) {
        the.setData({
          students: [],
          current: current,
          placeholder: "毕业学校、班级、班主任，就读专业、学校",
        })
        the.get_sign()
      } else {
        the.setData({
          students: [],
          current: current,
          placeholder: "请输入用户昵称",
        })
        the.get_user()
      }
    }
  },

  // 通过用户登录信息搜索报名记录
  get_user() {
    let the = this
    if (current == 0) {
      db.collection("user").where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.setData({
              students: res.data
            })
            db.collection("user").where({
              Name: db.RegExp({
                regexp: search_input,
                options: "i"
              }),
              teacher: _.neq(true),
            }).count({
              success(to) {
                wx.showToast({
                  title: to.total + "个学生",
                })
              }
            })
          } else {
            wx.showToast({
              title: '未招到学生',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 3) {
      db.collection("user").where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
        bookmark: true
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.setData({
              students: res.data
            })
            db.collection("user").where({
              Name: db.RegExp({
                regexp: search_input,
                options: "i"
              }),
              teacher: _.neq(true),
              bookmark: true
            }).count({
              success(to) {
                wx.showToast({
                  title: to.total + "个学生",
                })
              }
            })
          } else {
            wx.showToast({
              title: '未招到学生',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 4) {
      db.collection("user").where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
        ai: true
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.setData({
              students: res.data
            })
            db.collection("user").where({
              Name: db.RegExp({
                regexp: search_input,
                options: "i"
              }),
              teacher: _.neq(true),
              ai: true
            }).count({
              success(to) {
                wx.showToast({
                  title: to.total + "个学生",
                })
              }
            })
          } else {
            wx.showToast({
              title: '未招到学生',
              icon: "error"
            })
          }
        }
      })
    }
  },

  // 通过报名搜索报名记录
  get_sign() {
    let the = this
    if (current == 1) {
      db.collection("sign").where({
        state: "已报名",
        search_text: db.RegExp({
          regexp: search_input,
          options: "i",
        })
      }).orderBy("date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.setData({
              students: res.data
            })
            db.collection("sign").where({
              state: "已报名",
              search_text: db.RegExp({
                regexp: search_input,
                options: "i",
              })
            }).count({
              success(to) {
                wx.showToast({
                  title: to.total + "个学生",
                })
              }
            })
          } else {
            wx.showToast({
              title: '未招到学生',
              icon: "error"
            })
          }
        }
      })
    } else {
      db.collection("sign").where({
        state: "预报名",
        search_text: db.RegExp({
          regexp: search_input,
          options: "i",
        })
      }).orderBy("date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.setData({
              students: res.data
            })
            db.collection("sign").where({
              state: "预报名",
              search_text: db.RegExp({
                regexp: search_input,
                options: "i",
              })
            }).count({
              success(to) {
                wx.showToast({
                  title: to.total + "个学生",
                })
              }
            })
          } else {
            wx.showToast({
              title: '未招到学生',
              icon: "error"
            })
          }
        }
      })
    }
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    let the = this
    if (current == 0) {
      db.collection("user").skip(the.data.students.length).where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.data.students = the.data.students.concat(res.data)
            the.setData({
              students: the.data.students
            })
          } else {
            wx.showToast({
              title: '已获取全部',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 1) {
      db.collection("sign").skip(the.data.students.length).where({
        state: "已报名",
        search_text: db.RegExp({
          regexp: search_input,
          options: "i",
        }),
      }).orderBy("date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.data.students = the.data.students.concat(res.data)
            the.setData({
              students: the.data.students
            })
          } else {
            wx.showToast({
              title: '已获取全部',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 2) {
      db.collection("sign").skip(the.data.students.length).where({
        state: "预报名",
        search_text: db.RegExp({
          regexp: search_input,
          options: "i",
        })
      }).orderBy("date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.data.students = the.data.students.concat(res.data)
            the.setData({
              students: the.data.students
            })
          } else {
            wx.showToast({
              title: '已获取全部',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 3) {
      db.collection("user").skip(the.data.students.length).where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
        bookmark: true
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.data.students = the.data.students.concat(res.data)
            the.setData({
              students: the.data.students
            })
          } else {
            wx.showToast({
              title: '已获取全部',
              icon: "error"
            })
          }
        }
      })
    } else if (current == 4) {
      db.collection("user").skip(the.data.students.length).where({
        Name: db.RegExp({
          regexp: search_input,
          options: "i"
        }),
        teacher: _.neq(true),
        ai: true
      }).orderBy("notice_date", "desc").get({
        success(res) {
          if (res.data.length > 0) {
            the.data.students = the.data.students.concat(res.data)
            the.setData({
              students: the.data.students
            })
          } else {
            wx.showToast({
              title: '已获取全部',
              icon: "error"
            })
          }
        }
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      path: "/pages/my/registered/registered",
      title: "贵州职业院校志愿填报系统，选择学校、在线报名",
      imageUrl: "cloud://cloud1-3g2wexoj2e65dc8c.636c-cloud1-3g2wexoj2e65dc8c-1315563606/02素材/student.png",
    }
  }
})
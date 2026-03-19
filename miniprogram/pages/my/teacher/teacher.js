// pages/my/teacher/teacher.js
const db = wx.cloud.database()
const _ = db.command
let teacher
let cover = {temp: "", cloud: ""};
let life = [];
let discipline_range = [
  ["小学","初中","高中","艺术"],
  ["语文","数学","英语","俄语","日语","法语","德语","西班牙语"]
];
let discipline = []
let city = ["贵州省","贵阳市","花溪区","党武街道"]
let location
let search_text = ""
let onshow = false

Page({

  /**
   * 页面的初始数据
   */
  data: {
    discipline_range: [
      ["小学","初中","高中","艺术"],
      ["语文","数学","英语","俄语","日语","法语","德语","西班牙语"]
    ],
    course: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    db.collection("teacher").doc(options.scene).get({
      success(res){
        teacher = res.data
        discipline = teacher.discipline
        cover = {temp: "", cloud: teacher.cover}
        life = teacher.life;
        if (teacher.state != "封杀"){
					the.setData({
						teacher: teacher,
            discipline: discipline,
            address: teacher.address,
            life: teacher.life,
					})
          the.get_course()
          the.get_bank()
          console.log("打印", teacher.state)
          if (teacher.state != "审核中" && teacher.state != "修改审核中" && teacher.state != "通过"){
            wx.showModal({
              content: teacher.state,
              showCancel: false,
              title: '提示',
            })
          }
				} else {
					wx.showToast({
						title: "已封杀",
						icon: "error"
					})
				}
      }
    })
  },
  
  // 去课程页面
  go_course(){
    wx.switchTab({
      url: '/pages/course/course',
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {
    let the = this
  },

  // 选择小学/年级
  bindColumnChange(e){
    let the = this
    let column = e.detail.column  // 改变的是第几列的
    let value = e.detail.value  // 改变的列的值
    if (column==0){  // 改变第一列
      if (value==0){
        discipline_range[1] = ["语文","数学","英语","俄语","日语","法语","德语","西班牙语"]
        the.setData({
          discipline_range: discipline_range
        })
      } else if (value==1){
        discipline_range[1] = ["语文","数学","英语","物理","化学","生物","政治","历史","地理","俄语","日语","法语","德语","西班牙语"]
        the.setData({
          discipline_range: discipline_range
        })
      } else if (value==2){
        discipline_range[1] = ["语文","数学","英语","物理","化学","生物","政治","历史","地理","日语","俄语","德语","法语","西班牙语"]
        the.setData({
          discipline_range: discipline_range
        })
      } else if (value==3){
        discipline_range[1] = ["素描（绘画）","色彩（绘画）","速写（绘画）","工笔（国画）","写意（国画）","楷书（书法）","行书（书法）","草书（书法）","摄影","舞蹈","音乐（声乐）","音乐（钢琴）","音乐（吉他）","音乐（古筝）","音乐（小提琴）"]
        the.setData({
          discipline_range: discipline_range
        })
      }
    }
  },

  // 确定选择学校
  bindChange(e){
    let the = this
    let index = e.detail.value[0]
    let item = e.detail.value[1]
    let grade = discipline_range[0][index] + discipline_range[1][item]
    discipline.push({year: discipline_range[0][index], subject: discipline_range[1][item], grade: grade})
    the.setData({
      discipline: discipline
    })
    search_text = ""
    for (let i=0; i<discipline.length; i++){
      search_text = search_text+discipline[i].grade
    }
    for (let i=0; i<teacher.educational.length; i++){
      if (teacher.educational[i].school){
        search_text = search_text + teacher.educational[i].school + teacher.educational[i].title
      }
    }
    db.collection("teacher").doc(teacher._id).update({
      data: {
        discipline: discipline,
        search_text: search_text+teacher.address+teacher.name
      }
    })
  },

  // 删除学科范围
  del_discipline(e){
    let the = this
    let index = e.currentTarget.dataset.index
    wx.showModal({
      confirmColor: '#ff0000',
      confirmText: '删除',
      content: '是否删除 '+discipline[index].grade+" 学科",
      success: (result) => {
        if (result.confirm){
          discipline.splice(index,1)
          the.setData({
            discipline: discipline
          })
          search_text = ""
          for (let i=0; i<discipline.length; i++){
            search_text = search_text+discipline[i].grade
          }
          for (let i=0; i<teacher.educational.length; i++){
            if (teacher.educational[i].school){
              search_text = search_text + teacher.educational[i].school + teacher.educational[i].title
            }
          }
          db.collection("teacher").doc(teacher._id).update({
            data: {
              discipline: discipline,
              search_text: search_text+teacher.address+teacher.name
            }
          })
        }
      }
    })
  },

  // 修改费用
  price(){
    let the = this
    wx.showModal({
      content: ""+teacher.price,
      editable: true,
      placeholderText: '费用/小时(最低50)',
      title: '费用',
      success: (result) => {
        if (result.confirm && Number(result.content)>=50){
          teacher.price = Math.floor(Number(result.content))
          the.setData({
            teacher: teacher
          })
          db.collection("teacher").doc(teacher._id).update({
            data: {
              price: Math.floor(Number(result.content))
            }
          })
        }
      }
    })
  },

  // 获取地址输入
  address(e){
    let the = this
    city = e.detail.value
    if (!city[3]){
      wx.showToast({
        title: '出错，请重新选择',
        duration: 2500,
        icon: "error"
      })
    }
    the.setData({
      address: city[0]+"."+city[1]+"."+city[2]+"."+city[3]
    })
    teacher.address = the.data.address
    search_text = ""
    for (let i=0; i<discipline.length; i++){
      search_text = search_text+discipline[i].grade
    }
    for (let i=0; i<teacher.educational.length; i++){
      if (teacher.educational[i].school){
        search_text = search_text + teacher.educational[i].school + teacher.educational[i].title
      }
    }
    db.collection("teacher").doc(teacher._id).update({
      data: {
        address: the.data.address,
        search_text: search_text+teacher.address+teacher.name
      }
    })
  },

  /**
   * 选择封面图片
   */
  upCover: function () {
    let the = this;
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        cover.temp = res.tempFilePaths[0]
        cover.cloud = "正装照片/"+teacher._openid+0+".jpg"
        teacher.cover = cover.temp
        the.setData({
          teacher: teacher
        })
        wx.cloud.uploadFile({
          cloudPath: cover.cloud,
          filePath: cover.temp,
        })
        db.collection("teacher").doc(teacher._id).add({
          data: {
            state: "修改审核中"
          }
        })
      }
    })
  },

  // 修改生活照片
  edit_life(e){
    let the = this
    let index = e.currentTarget.dataset.index
    wx.showActionSheet({
      itemList: ["更换第"+(index+1)+"张图片"],
      success: (result) => {
        if (result.tapIndex==0){
          the.replace_life(index)
        }
      }
    })
  },

  // 更换生活照片
  replace_life(event){
    let the = this
    wx.chooseMedia({
      camera: ["amera","album"],
      count: 1,
      mediaType: ["image"],
      success: (result) => {
        teacher.life[event] = result.tempFiles[0].tempFilePath
        the.setData({
          teacher: teacher,
          life: teacher.life
        })
        wx.cloud.uploadFile({
          cloudPath: "生活照片/"+teacher._openid+event+".jpg",
          filePath: teacher.life[event],
        })
        teacher.life[event] = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/"+"生活照片/"+teacher._openid+event+".jpg"
        
        db.collection("teacher").doc(teacher._id).update({
          data: {
            state: "修改审核中"
          }
        })
      }
    })
  },

  /**
   * 选择并上传生活图片
   */
  up_life: function () {
    let the = this;
    wx.chooseMedia({
      camera: ["album"],
      count: 1,
      sizeType: ["original"],
      mediaType: ["image"],
      success: (result) => {
        // teacher.life为本地显示需要，上传至云端需要另外使用life
        teacher.life[life.length] = result.tempFiles[0].tempFilePath
        the.setData({
          teacher: teacher,
          life: teacher.life
        })
        life.splice((teacher.life.length-1), 1)
        wx.cloud.uploadFile({
          cloudPath: "生活照片/"+teacher._openid+life.length+".jpg",
          filePath: result.tempFiles[0].tempFilePath,
        })
        life.push("cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/"+"生活照片/"+teacher._openid+life.length+".jpg",)
        db.collection("teacher").doc(teacher._id).update({
          data: {
            state: "修改审核中",
            life: life
          }
        })
      },
    })
  },

  // 修改教学理念
  idea(e){
    let the = this
    if (e.detail.value.length>=10){
      db.collection("teacher").doc(teacher._id).update({
        data: {
          state: "修改审核中",
          idea: e.detail.value
        }
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let the = this
    if (onshow){
      onshow = false
      the.get_course()
    }
    if (teacher){
      the.get_bank()
    }
  },

  // 获取余额
  get_bank(){
    let the = this
    db.collection("bank").where({_openid: teacher._openid}).get({
      success(too){
        the.setData({
          bank: too.data[0]
        })
      }
    })
  },

  // 获取课程
  get_course(){
    let the = this
    let date = new Date()
    db.collection("course").where({_openid: teacher._openid, date: _.lte(date)}).get({
      success(result){
        if (result.data.length>0){
          let temp = result.data
          let length = temp.length
          for (let i=0; i<length; i++){
            let stamp = temp[i].date.getTime() + 86400000*7
            let ymd = new Date(stamp).getFullYear()+"/"+(new Date(stamp).getMonth()+1)+"/"+new Date(stamp).getDate()
            db.collection("course").doc(temp[i]._id).update({
              data: {
                Year_month_day: ymd,
                date: new Date(stamp)
              }, success(){
                if (i+1>=length){
                  the.get_course()
                }
              }
            })
          }
        } else {
          db.collection("course").where({_openid: teacher._openid}).orderBy("date","asc").get({
            success(res){
              let course = res.data
              let length = course.length
              for (let i=0; i<length; i++){
                db.collection("course_order").where({Year_month_day: course[i].Year_month_day}).count({
                  success(to){
                    if (to.total){
                      course[i].make = true
                    } else {
                      course[i].make = false
                    }
                    if (i+1>=length){
                      the.setData({
                        course: course
                      })
                    }
                  }
                })
              }
              if (length==0){
                onshow = true
                wx.navigateTo({
                  url: "./add/add?scene="+teacher._id
                })
              }
            }
          })
        }
      }
    })
  },

  // 编辑课程
  set_course(e){
    let the = this
    let index = e.currentTarget.dataset.index
    wx.showActionSheet({
      itemList: ["取消"+the.data.course[index].Year_month_day+"的课程","删除后重新上传","删除"],
      success: (result) => {
        if (result.tapIndex==0){
          wx.showLoading({
            title: '正在为你设置上课新日期',
            mask: true,
          })
          let stamp = the.data.course[index].date.getTime() + 86400000*7
          let ymd = new Date(stamp).getFullYear()+"/"+(new Date(stamp).getMonth()+1)+"/"+new Date(stamp).getDate()
          db.collection("course").doc(the.data.course[index]._id).update({
            data: {
              Year_month_day: ymd,
              date: new Date(stamp)
            }, success(){
              wx.showToast({
                title: '已为你设置上课新日期'
              })
              the.data.course[index].Year_month_day = ymd
              the.data.course[index].date = new Date(stamp)
              the.setData({
                course: the.data.course
              })
            }
          })
        } else if (result.tapIndex==1){
          wx.showLoading({
            title: '删除中',
            mask: true
          })
          if (the.data.course.length<=1){
            db.collection("teacher").doc(teacher._id).update({
              data: {
                course: false,
                state: "修改审核中",
                course_range: []
              }
            })
          } else {
            let temp_range = []
            let course = the.data.course
            for (let i=0; i<course.length; i++){
              temp_range.concat(course[i])
            }
            db.collection("teacher").doc(teacher._id).update({
              data: {
                course_range: temp_range
              }
            })
          }
          db.collection("course").doc(the.data.course[index]._id).remove({
            success(){
              wx.hideLoading()
              wx.navigateTo({
                url: "/pages/my/teacher/add/add"
              })
            }
          })
        } else if (result.tapIndex==2){
          wx.showLoading({
            title: '删除中',
            mask: true
          })
          db.collection("course").doc(the.data.course[index]._id).remove({
            success(){
              wx.hideLoading()
              the.data.course.splice(index, 1)
              the.setData({
                course: the.data.course
              })
              if (the.data.course.length==0){
                db.collection("teacher").doc(teacher._id).update({
                  data: {
                    course: false,
                    state: "修改审核中",
                    course_range: []
                  }
                })
              } else {
                let temp_range = []
                let course = the.data.course
                for (let i=0; i<course.length; i++){
                  temp_range.concat(course[i])
                }
                db.collection("teacher").doc(teacher._id).update({
                  data: {
                    course_range: temp_range
                  }
                })
              }
            }
          })
        }
      }
    })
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
    let the = this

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
      path: "/pages/home/login/login?target=/pages/home/detail/detail&scene="+teacher._id+"&share_openid="+teacher._openid,
      imageUrl: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/素材/share.jpg",
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
  }
})
// pages/mine/manager/mall/add/add.js
const app = getApp();
const db = wx.cloud.database();
var user = {}
var cover = {temp: "", cloud: ""};
// var idcard = {temp: ["/images/idcard0.png","/images/idcard1.png"], cloud: []};
var detail = {temp: [], cloud: []};
var teacher = {temp: [], cloud: []};
var discipline_range = [
  ["小学","初中","高中","艺术"],
  ["语文","数学","英语","俄语","日语","法语","德语","西班牙语"]
];
var discipline = []
var educational = [
    {title: "本科", school: "", image: {temp: "/images/certificate.png", cloud: ""}},
    {title: "硕士研究生", school: "", image: {temp: "/images/certificate.png", cloud: ""}},
    {title: "博士研究生", school: "", image: {temp: "/images/certificate.png", cloud: ""}},
  ]  //学历
let city = ["贵州省","贵阳市","花溪区","党武街道"]
let location

Page({

  /**
   * 页面的初始数据
   */
  data: {
    cover: cover,
    // idcard: idcard,
    detail: detail,
    teacher: teacher,
    discipline_range: [
      ["小学","初中","高中","艺术"],
      ["语文","数学","英语","俄语","日语","法语","德语","西班牙语"]
    ],
    discipline: [],
    educational: educational,
    address: "贵州省.贵阳市.花溪区.党武街道"
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let the = this
    wx.hideShareMenu()
    the.data.cover = [];
    // the.data.idcard = [];
    the.data.detail = [];
    // 获取店铺
    db.collection("user").get({
      success(res){
        user = res.data[0]
        the.setData({
          phone: user.phone
        })
        db.collection("teacher").where({_openid: user._openid}).get({
          success(to){
            if (to.data.length>0){
              wx.redirectTo({
                url: '/pages/my/teacher/teacher?scene='+to.data[0]._id,
              })
            }
          }
        })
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
        cover.cloud = "正装照片/"+user._openid+0+".jpg"
        the.setData({
          cover: cover
        })
      }
    })
  },

  /**
   * 选择生活图片
   */
  upDetail: function () {
    let the = this;
    let counts = 9 - detail.temp.length;
    wx.chooseImage({
      sizeType: ["original"],
      count: counts,
      success: function (res) {
        detail.temp = detail.temp.concat(res.tempFilePaths) //images是一个数组
        the.setData({
          detail: detail
        })
      },
    })
  },

  /**
   * 选择身份证图片
   */
  upIdcard: function (e) {
    let the = this;
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        idcard.temp[e.currentTarget.dataset.index] = res.tempFilePaths[0] //images是一个数组
        the.setData({
          idcard: idcard
        })
      },
    })
  },

  /**
   * 选择教师资格证图片
   */
  upTeacher: function () {
    let the = this;
    let counts = 9 - teacher.temp.length;
    wx.chooseImage({
      sizeType: ["original"],
      count: counts,
      success: function (res) {
        teacher.temp = teacher.temp.concat(res.tempFilePaths) //images是一个数组
        the.setData({
          teacher: teacher
        })
      },
    })
  },

  /**
   * 选择学历证明图片
   */
  upEducational: function (e) {
    let the = this;
    let index = e.currentTarget.dataset.index
    wx.chooseImage({
      sizeType: ["original"],
      count: 1,
      success: function (res) {
        educational[index].image.temp = res.tempFilePaths[0]
        educational[index].image.cloud = "学历证明/"+user._openid+index+".jpg"
        the.setData({
          educational: educational
        })
      }
    })
  },

  /**
  * 删除生活图片
  */
  deleteDetail: function (event) {
    var the = this;
    var position = event.currentTarget.dataset.index;
    detail.temp.splice(position, 1);
    the.setData({  // 渲染图片
      detail: detail,
    })
    wx.showToast({
      title: '删除成功',
    })
  },

  /**
  * 删除教师资格证图片
  */
  deleteTeacher: function (event) {
    var the = this;
    var position = event.currentTarget.dataset.index;
    teacher.temp.splice(position, 1);
    the.setData({  // 渲染图片
      teacher: teacher,
    })
    wx.showToast({
      title: '删除成功',
    })
  },

  /**
  * 删除学历证明图片
  */
  deleteEducational: function (event) {
    var the = this;
    var index = event.currentTarget.dataset.index;
    educational[index].iamges = {temp: "/images/certificate.png", cloud: ""};
    the.setData({  // 渲染图片
      educational: educational,
    })
    wx.showToast({
      title: '删除成功',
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
        the.setData({
          phone: phoneNumber
        })
      }
    })
    wx.hideLoading()
  },

  // 选择小学初中高中艺术/年级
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

  // 确定选择教学学科
  bindChange(e){
    let the = this
    let index = e.detail.value[0]
    let item = e.detail.value[1]
    let grade = discipline_range[0][index] + discipline_range[1][item]
    discipline.push({year: discipline_range[0][index], subject: discipline_range[1][item], grade: grade})
    the.setData({
      discipline: discipline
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
        }
      }
    })
  },

  // 添加学历
  add_school(e){
    let the = this
    let index = e.currentTarget.dataset.index
    wx.showModal({
      cancelText: '删除学历',
      cancelColor: '#ff0000',
      confirmText: '确认添加',
      content: e.currentTarget.dataset.school,
      editable: true,
      placeholderText: '输入学校全名',
      showCancel: true,
      title: '提示',
      success: (result) => {
        if (result.confirm){
          if (result.content){
            educational[index].school = result.content
            the.setData({
              educational: educational
            })
          }
        } else if (result.cancel){
          educational[index].school = ""
          educational[index].image.temp = "/images/certificate.png"
          the.setData({
            educational: educational
          })
        }
      }
    })
  },

  // 获取地址输入
  address(e){
    let the = this
    city = e.detail.value
    the.setData({
      address: city[0]+"."+city[1]+"."+city[2]+"."+city[3]
    })
  },

  /* 发布 */
  formSubmit: function (e) {
    let the = this;
    wx.showLoading({
      title: '提交中',
    })
    the.data.name = e.detail.value.name;
    // the.data.idcard = e.detail.value.idcard;
    the.data.original = e.detail.value.original;
    the.data.total = e.detail.value.total;
    the.data.idea = e.detail.value.idea;
    the.data.number = e.detail.value.number;
    the.data.price = e.detail.value.price;
    if (cover.temp.length > 0) {
      if (detail.temp.length > 0) {
        // if (idcard.temp[0][0] != "/" && idcard.temp[1][0] != "/") {
          if (educational[0].school || educational[1].school || educational[2].school) {
            if (the.data.name.length > 0) {
              // if (the.data.idcard.length == 18) {
                if (the.data.phone.length > 0) {
                  if (the.data.idea.length >= 10) {
                    if (Number(the.data.price) >= 50) {
                      if (discipline.length>0){
                        the.location()
                      } else {
                        wx.showModal({content: '请选择辅导学科',})
                        wx.hideLoading()
                      }
                    } else {
                      wx.showModal({content: '教学费用最低50元/小时',})
                      wx.hideLoading()
                    }
                  } else {
                    wx.showModal({content: '请输入教学理念至少10个字'})
                    wx.hideLoading()
                  }
                } else {
                  wx.showModal({content: '请授权电话号码'})
                  wx.hideLoading()
                }
              // } else {
              //   wx.showModal({content: '身份证号码不足18位数'})
              //   wx.hideLoading()
              // }
            } else {
              wx.showModal({content: '请输入真实姓名'})
              wx.hideLoading()
            }
          } else {
            wx.showModal({content: '请上传至少一个学历'})
            wx.hideLoading()
          }
        // } else {
        //   wx.showModal({content: '请上传身份证'})
        //   wx.hideLoading()
        // }
      } else {
        wx.showModal({content: '至少1张生活照片'})
        wx.hideLoading()
      }
    } else {
      wx.showModal({content: '上传正装照片'})
      wx.hideLoading()
    }
  },

  // 获取地址经纬度
  location(){
    let the = this
    the.setData({
      load: true
    })
    wx.chooseLocation({
      success: (result) => {
        location = {
          longitude: result.longitude,
          latitude: result.latitude,
          name: result.name,
          address: result.address
        }
        the.saveDataToServer();
      }
    })
  },

  /**
   * 保存到发布集合中
   */
  saveDataToServer: function () {
    var the = this
    wx.cloud.uploadFile({
      cloudPath: cover.cloud,
      filePath: cover.temp,
    })
    // for (let i = 0; i < idcard.temp.length; i++) {
    //   wx.cloud.uploadFile({
    //     cloudPath: "身份证照片/"+user._openid+i+".jpg",
    //     filePath: idcard.temp[i],
    //   })
    //   let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/身份证照片/"+user._openid+i+".jpg";
    //   idcard.cloud.push(temp)
    // }
    for (let i = 0; i < detail.temp.length; i++) {
      wx.cloud.uploadFile({
        cloudPath: "生活照片/"+user._openid+i+".jpg",
        filePath: detail.temp[i],
      })
      let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/生活照片/"+user._openid+i+".jpg";
      detail.cloud.push(temp)
    }
    for (let i = 0; i < teacher.temp.length; i++) {
      wx.cloud.uploadFile({
        cloudPath: "教师资格证/"+user._openid+i+".jpg",
        filePath: teacher.temp[i],
      })
      let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/教师资格证/"+user._openid+i+".jpg";
      teacher.cloud.push(temp)
    }
    for (let i = 0; i < 3; i++) {
      if (educational[i].image.temp[0]=="c"){
        wx.cloud.uploadFile({
          cloudPath: "学历证明/"+user._openid+i+".jpg",
          filePath: educational.temp[i],
        })
        let temp = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/学历证明/"+user._openid+i+".jpg";
        educational.cloud.push(temp)
      }
    }
    let search_text = ""
    for (let i=0; i<discipline.length; i++){
      search_text = search_text+discipline[i].grade
    }
    for (let i=0; i<educational.length; i++){
      if (educational[i].school){
        search_text = search_text + educational[i].school + educational[i].title
      }
    }
    setTimeout(() => {
      let date = new Date()
      db.collection('teacher').add({
        data: {
          user: user,
          cover: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/" + cover.cloud,
          life: detail.cloud,
          name: the.data.name,
          idcard: {
            idcard: "",
            photo: "",
          },
          phone: the.data.phone,
          teacher: teacher.cloud,
          discipline: discipline,
          educational: educational,
          price: Math.floor(Number(the.data.price)),
          idea: the.data.idea,
          address: the.data.address,
          location: db.Geo.Point(location.longitude, location.latitude),
          location_address: location,
          recommend: 0,
          view: 1,
          date: date,
          state: "审核中",
          duration: 0, // 教学时长
          comment: 0,
          ranking: 0,
          bookmark: 0,
          score: 5,
          course: false,   // 未上传课程或没有开课时间
          course_range: [],
          light_date: date.getFullYear()+""+(date.getMonth()+1)+""+date.getDate(),
          search_text: search_text+the.data.address+the.data.name,
        }, success: function (res) {
          // 清空数据
          cover = {temp: "", cloud: ""};
          // idcard = {temp: [], cloud: []};
          detail = {temp: [], cloud: []};
          educational = []
          the.setData({
            cover: cover,
            // idcard: idcard,
            detail: detail,
          })
          wx.showToast({
            title: '提交成功',
          })
          setTimeout(() => {
            wx.redirectTo({
              url: '/pages/my/teacher/settle/settle?scene='+res._id,
            })
          }, 300);
        }
      })
    }, 1000);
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
  previewIdcard: function (e) {
    var index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: idcard.temp[index],
      urls: idcard.temp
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

	// 用户服务协议
	file0(){
		wx.showLoading()
		wx.downloadFile({
			url: "https://7475-tutor-0gg1frnj9b400134-1317032109.tcb.qcloud.la/%E7%B4%A0%E6%9D%90/%E7%94%A8%E6%88%B7%E6%9C%8D%E5%8A%A1%E5%8D%8F%E8%AE%AE.docx?sign=a24dd730d1a37f75e847032e0f0fcbe9&t=1685157131",
			success: function (res) {
				const filePath = res.tempFilePath
				wx.openDocument({
					filePath: filePath
				})
				wx.hideLoading()
			}
		})
	},

	// 隐私政策
	file1(){
		wx.showLoading()
		wx.downloadFile({
			url: "https://7475-tutor-0gg1frnj9b400134-1317032109.tcb.qcloud.la/%E7%B4%A0%E6%9D%90/%E9%9A%90%E7%A7%81%E6%94%BF%E7%AD%96.doc?sign=c518aedf539cab9d2299fe61d47eb2f3&t=1685157266",
			success: function (res) {
				const filePath = res.tempFilePath
				wx.openDocument({
					filePath: filePath
				})
				wx.hideLoading()
			}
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
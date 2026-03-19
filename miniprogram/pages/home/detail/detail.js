// pages/position/position.js
const db = wx.cloud.database()
const _ = db.command
let teacher
let user
let bookmark
var school = [
  ["小学","初中","高中"],
  ["一年级","二年级","三年级","四年级","五年级","六年级"]
]

Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		bookmark: 0,  // 收藏
		duration: 2,  // 上课时长
		discipline_index: 0,  // 学科
    school: [
      ["小学","初中","高中"],
      ["一年级","二年级","三年级","四年级","五年级","六年级"]
    ],
    note: ""
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (options) {
		let the = this
		db.collection("teacher").doc(options.scene).get({
			success(res){
				teacher = res.data
				if (teacher.state != "封杀"){
					the.setData({
						teacher: teacher,
						images: teacher.teacher.concat(teacher.life)
					})
          the.get_course()
					the.get_bookmark()
				} else {
					wx.showToast({
						title: "已封杀",
						icon: "error"
					})
				}
			}
		})
		// 获取用户数据
		db.collection("user").get({
			success(res){
				user = res.data[0]
				the.setData({
					user: user
				})
			}
		})
	},

	// 获取收藏
	get_bookmark(){
		let the = this
		db.collection("bookmark").where({teacher_id: teacher._id}).get({
			success(res){
				if (res.data.length>0){
					bookmark = res.data[0]
					the.setData({
						bookmark: 1
					})
				} else {
					the.setData({
						bookmark: 0
					})
				}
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
            }
          })
        }
      }
    })
  },

	// 用户点击收藏
	bookmark(){
		let the = this
		if (the.data.bookmark=="0"){
			the.setData({
				bookmark: 1
			})
			db.collection("bookmark").add({
				data: {
					teacher: teacher,
					teacher_id: teacher._id,
					date: new Date(),
					user: user
				}, success(res){
					db.collection("bookmark").doc(res._id).get({
						success(to){
							bookmark = to.data
						}
					})
				}
			})
		} else {
			the.setData({
				bookmark: 0
			})
			db.collection("bookmark").doc(bookmark._id).remove()
		}
	},

	/**
	 * 生命周期函数--监听页面初次渲染完成
	 */
	onReady: function () {
		let the = this
		db.collection("user").get({
			success(res){
				user = res.data[0]
			}
		})
	},

	// 进入商城
	mall(){
		wx.navigateTo({
			url: '/pages/bookmark/mall/mall',
		})
	},

	// 查看大图
	view_image(e){
		let the = this
		let index = e.currentTarget.dataset.index
		wx.previewImage({
			urls: the.data.images,
			current: the.data.images[index]
		})
	},

	// 点击课程
	course(e){
		let the = this
		the.spring()
		let index = e.currentTarget.dataset.index
		the.setData({
			choose: index,
			score_into_view: "C"+index,
			start: the.data.course[index].time.start
		})
	},

	// 点击已被预定的课程
	none(e){
		wx.showToast({
			title: '已被预定',
			icon: "none"
		})
	},

  // 预约课程
  spring(){
		let the = this
    the.setData({
      show_spring: true
    })
    wx.setNavigationBarColor({
      backgroundColor: '#7a7a7a',
      frontColor: "#000000",
    })
  },

  // 关闭预约
  close_spring(){
    let the = this
    the.setData({
      show_spring: false
    })
    wx.setNavigationBarColor({
      backgroundColor: '#f6f6f6',
      frontColor: "#000000",
    })
	},

	// 选择学科
	discipline(){
		let the = this
		let itemList = []
		for (let i=0; i<teacher.discipline.length; i++){
			itemList.push(teacher.discipline[i].grade)
		}
		wx.showActionSheet({
			itemList: itemList,
			success: (result) => {
				if (result.tapIndex==0){
					the.setData({
						discipline_index: 0
					})
				} else if (result.tapIndex==1){
					the.setData({
						discipline_index: 1
					})
				}
			},
		})
	},

	// 开始时间
	start(e){
		this.setData({
			start: e.detail.value
		})
	},

	// 上课时长
	duration(){
		let the = this
		wx.showActionSheet({
			itemList: ["2小时","3小时","4小时","5小时","6小时"],
			alertText: '休息时间不算时长',
			success: (result) => {
				if (result.tapIndex==0){
					the.setData({
						duration: 2
					})
				} else if (result.tapIndex==1){
					the.setData({
						duration: 3
					})
				} else if (result.tapIndex==2){
					the.setData({
						duration: 4
					})
				} else if (result.tapIndex==3){
					the.setData({
						duration: 5
					})
				} else if (result.tapIndex==4){
					the.setData({
						duration: 6
					})
				}
			},
		})
	},

  // 修改收货人昵称
  edit_name(){
    let the = this
    wx.showModal({
      content: user.Name,
      editable: true,
      placeholderText: '请输入学生姓名',
      title: '请输入学生姓名',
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

  // 选择小学/年级
  gradeColumnChange(e){
    let the = this
    let column = e.detail.column
    let value = e.detail.value
    if (column==0){
      if (value==0){
        school[1] = ["一年级","二年级","三年级","四年级","五年级","六年级"]
        the.setData({
          school: school
        })
      } else if (value==1){
        school[1] = ["初一","初二","初三"]
        the.setData({
          school: school
        })
      } else if (value==2){
        school[1] = ["高一","高二","高三"]
        the.setData({
          school: school
        })
      }
    }
	},
	
  // 选择学年
  gradeChange(e){
    let the = this
    let index = e.detail.value[0]
    let item = e.detail.value[1]
		let grade = school[0][index] + school[1][item]
		user.grade = {
			year: school[0][index],
			mate: school[1][item],
			grade: grade,
		},
		the.setData({
			user: user
		})
		db.collection("user").doc(user._id).update({
			data: {
				grade: {
					year: school[0][index],
					mate: school[1][item],
					grade: grade,
				},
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

  // 获取备注输入
  note(e){
    this.setData({
      note: e.detail.value
    })
  },

  // 确认预约
  confirm(){
    let the = this
    the.setData({
      load: true
    })
    if (the.data.course[the.data.choose] && the.data.start){
      if (user.Name){
        if (user.grade.year){
          if (user.phone){
            if (user.address.city.length>0){
              if (user.address.shipping){
                the.pay()
              } else {
                wx.showToast({
                  title: '请填写小区楼/单元/门牌号',
                  duration: 1000,
                  icon: "none"
                })
                the.setData({
                  load: false
                })
                the.edit_shipping()
              }
            } else {
              wx.showToast({
                title: '请填写上课地点',
                icon: "none"
              })
              the.setData({
                load: false
              })
            }
          } else {
            wx.showToast({
              title: '请填授权联系电话',
              icon: "none"
            })
            the.setData({
              load: false
            })
          }
        } else {
          wx.showToast({
            title: '请选择学生年级（学年）',
            icon: "none"
          })
          the.setData({
            load: false
          })
        }
      } else {
        wx.showToast({
          title: '请填写学生姓名',
          duration: 1000,
          icon: "none"
        })
        the.setData({
          load: false
        })
        the.edit_name()
      }
    } else {
      wx.showToast({
        title: '请选择上课时间',
        duration: 1000,
        icon: "none"
      })
      the.setData({
        load: false
      })
    }
  },
  
  // 开启支付预报名费 弹起支付
  pay(){
    let the = this
    wx.cloud.callFunction({
      name: 'pay',
      data: {
        total_fee: parseFloat(teacher.price*the.data.duration).toFixed(2) * 100,  //以分计算，所以乘以100
        attach: 'anything',
        body: "黔灵家教，成就学霸！"
      }
    }).then(res => {
      wx.requestPayment({
        appId: res.result.appid,
        timeStamp: res.result.timeStamp,
        nonceStr: res.result.nonce_str,
        package: 'prepay_id=' + res.result.prepay_id,
        signType: 'MD5',
        paySign: res.result.paySign,
        success: function () {
          the.add_order()
        }, fail() {  // 点击取消支付
          the.setData({
            load: false
          })
        }
      })
    })
  },


  // 减少积分并生成订单
  add_order(){
    let the = this
    let date = new Date()
    db.collection("course_order").count({
      success(res){
        let order_id = date.getFullYear()+""+(date.getMonth()+1)+date.getDate()+(res.total+1)
        console.log("调试打印", user,)
        db.collection("course_order").add({
          data: {
            user: user,
            price: teacher.price,
            order_id: order_id,
            teacher: teacher,
            teacher_id: teacher._id,
            date: date,
            Year_month_day: date.getFullYear()+"/"+(date.getMonth()+1)+"/"+date.getDate(),
            day: date.getDay(),
            time: date.getHours()+":"+date.getMinutes(),
            state: "家教开始准备教案",
            course: the.data.course[the.data.choose],
            start: the.data.start,
            duration: the.data.duration,
            note: the.data.note,
            discipline: teacher.discipline[the.data.discipline_index]
          },success(){
            wx.showToast({
              title: '预约成功',
            })
            setTimeout(() => {
              wx.reLaunch({
                url: '/pages/course/course',
              })
            }, 1000);
          }
        })
      }
    })
  },

	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {
    return {
      path: "/pages/home/login/login?target=/pages/home/detail/detail&scene="+teacher._id+"&share_openid="+user._openid,
      imageUrl: teacher.cover,
      title: "黔灵家教，成就学霸！Qianling tutol"
    }
	}
})

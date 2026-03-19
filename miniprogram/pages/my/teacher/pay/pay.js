// pages/face/my/money/money.js  押金被扣仅自己可以操作，如取消订单被扣押金，客户申诉处理被扣押金，如果三天不处理，客服介入后云端处理，将扣除更多押金
// 押金和个人的money是分开的
const app = getApp()
const db = wx.cloud.database()
var bank
var user
var money = 0
var store = 0
var rider = 0

Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		bank: {},
		money: 0,  // 可用余额，也就是bank里面的money
		store: 0,
		rider: 0,
		take_money: 0,
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (options) {
		wx.hideShareMenu()
    if(options.collect){
      wx.reLaunch({
        url: '/pages/home/login/login',
      })
    }
		let the = this
		// 传值进来的是bank的id
		db.collection("bank").doc(options.scene).get({
			success(res) {
				bank = res.data
				money = Number(res.data.money)
				the.setData({
					bank: bank,
					money: money,
					store: store,
					rider: rider,
				})
				// store = bank.store
				// rider = bank.rider
				db.collection("user").where({	_openid: bank._openid}).get({
					success(res) {
						user = res.data[0]
						the.setData({
							user: user
						})
						the.get_take()
					}
				})
			}
		})
	},

	// 获取正在提现的通知
	get_take(){
		let the = this
		db.collection("take").where({_openid: user._openid, say: "资金提现", state: "待提现"}).get({
			success(res){
				the.setData({
					take_money: res.data[0].money
				})
			}
		})
	},

	// 充值店铺押金，暂时没有做店铺押金
	store(){
		let the = this
		if (store>0){
			wx.showActionSheet({
				itemList: ["取出","充值"],
				success: (result) => {
					if (result.tapIndex==0){
						db.collection("mall").where({_openid: user._openid}).count({
							success(to){
								if (to.total>0){
									wx.showModal({
										confirmText: '去删除',
										content: '你还有'+to.total+"个商品未删除，请将店铺中的商品删除完后进行提现",
										showCancel: true,
										title: '提示',
										success: (result) => {
											if (result.confirm){
												wx.navigateTo({
													url: '/pages/mall/baby/baby?scene='+res.data._id,
												})
											}
										}
									})
								} else {
									the.store_deposit()
								}
							}
						})
					} else if (result.tapIndex==1){
						wx.showModal({
							confirmText: '支付',
							editable: true,
							placeholderText: '请输入充值金额',
							showCancel: true,
							title: '提示',
							success: (result) => {
								if (result.confirm){
									wx.showLoading({
										title: '支付中',
									})
									if (result.content>0){
										let temp_money = Number(result.content)
										db.collection("bank").doc(bank._id).get({
											success(res){
												if (res.data.money>temp_money){
													db.collection("bank").doc(bank._id).update({
														data: {
															money: Math.floor((res.data.money-temp_money)*100)/100,
															store: Math.floor((Number(res.data.store) + temp_money)*100)/100,
														}, success(){
															wx.showToast({
																title: '充值成功',
															})
															money = Math.floor((res.data.money-temp_money)*100)/100
															store = Math.floor((Number(res.data.store) + temp_money)*100)/100
															the.setData({
																money: money,
																store: store
															})
														}
													})
												} else {
													wx.cloud.callFunction({
														name: 'pay',
														data: {
															money_fee: parseFloat(temp_money).toFixed(2) * 100,  //以分计算，所以乘以100
															attach: 'anything',
															body: "瑶辞镖局.店铺押金充值"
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
																db.collection("money").doc(store_id).update({
																	data: { 
																		store: Math.floor((Number(res.data.store) + temp_money)*100)/100
																	}, success(){
																		wx.showToast({
																			title: '充值成功',
																		})
																		store = Math.floor((Number(res.data.store) + temp_money)*100)/100
																		the.setData({
																			store: store
																		})
																	}
																})
															}, fail() {  // 点击取消支付
																wx.hideLoading()
															}
														})
													})
												}
											}
										})
									} else {
										wx.showToast({
											title: "请正确填写充值金额",
											icon: "none"
										})
									}
								}
							}
						})
					}
				}
			})
		} else {
			wx.showModal({
				confirmText: '支付',
				content: "您将支付20元作为在店铺押金",
				showCancel: true,
				title: '提示',
				success: (result) => {
					if (result.confirm){
						if (money>20){
							db.collection("bank").doc(bank._id).update({
								data: {
									money: money-20,
									store: 20,
								}, success(){
									wx.showToast({
										title: '支付成功',
									})
									money = money-20
									the.setData({
										store: 20,
										money: money,
									})
									store = 20
									the.get_store()
								}
							})
						} else {
							wx.cloud.callFunction({
								name: 'pay',
								data: {
									money_fee: parseFloat(20).toFixed(2) * 100,  //以分计算，所以乘以100
									attach: 'anything',
									body: "瑶辞镖局.店铺押金"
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
										db.collection("bank").doc(bank._id).update({
											data: {
												store: 20,
											}, success(){
												wx.showToast({
													title: '支付成功',
												})
												the.setData({
													store: 20,
												})
												store = 20
												the.get_store()
											}
										})
									}, fail() {  // 点击取消支付
										wx.hideLoading()
									}
								})
							})
						}
					}
				}
			})
		}
	},

	// 店铺押金取出
	store_deposit(){
		let the = this
		if (bank.payment_code){
			db.collection("take").where({_openid: user._openid, state: "待提现"}).count({
				success(to){
					if (to.total==0){
						wx.showLoading({
							title: '提现中'
						})
						db.collection("bank").doc(bank._id).update({
							data: {
								store: 0
							}
						})
						db.collection("take").add({
							data: {
								money: store,
								payment_code: bank.payment_code,
								say: "押金提现",
								user: user,
								date: new Date(),
								state: "待提现"
							}, success(){
								wx.hideLoading()
								wx.showModal({
									content: '申请提交成功，提现将在周日到账',
									showCancel: false
								})
								store = 0
								the.setData({
									store: 0
								})
								the.get_take()
							}
						})
					} else {
						wx.showToast({
							title: '已有提现在处理中',
							icon: "none"
						})
					}
				}
			})
		} else {
			wx.showModal({
				confirmText: '上传',
				content: '请上传你的微信收款二维码',
				showCancel: true,
				title: '提示',
				success: (result) => {
					if (result.confirm){
						the.add_code()
					}
				}
			})
		}
	},

	// 充值骑手押金
	rider(){
		let the = this
		wx.showActionSheet({
			itemList: ["取出","充值"],
			success: (result) => {
				if (result.tapIndex==0){
					if (rider>0){
						if (bank.payment_code){
							db.collection("take").where({_openid: user._openid, state: "待提现"}).count({
								success(to){
									if (to.total==0){
										wx.showLoading({
											title: '提现中'
										})
										db.collection("bank").doc(bank._id).update({
											data: {
												rider: 0
											}
										})
										db.collection("take").add({
											data: {
												money: rider,
												payment_code: bank.payment_code,
												say: "押金提现",
												user: user,
												date: new Date(),
												state: "待提现"
											}, success(){
												wx.hideLoading()
												wx.showModal({
													content: '申请提交成功，提现将在周日到账',
													showCancel: false
												})
												rider = 0
												the.setData({
													rider: 0
												})
												the.get_take()
											}
										})
									} else {
										wx.showToast({
											title: '已有提现在处理中',
											icon: "none"
										})
									}
								}
							})
						} else {
							wx.showModal({
								confirmText: '上传',
								content: '请上传你的微信收款二维码',
								showCancel: true,
								title: '提示',
								success: (result) => {
									if (result.confirm){
										the.add_code()
									}
								}
							})
						}
					} else {
						wx.showToast({
							title: '骑手押金不足',
							icon: "none"
						})
					}
				} else if (result.tapIndex==1){
					wx.showModal({
						confirmText: '支付',
						editable: true,
						placeholderText: '请输入充值金额',
						showCancel: true,
						title: '提示',
						success: (result) => {
							if (result.confirm){
								wx.showLoading({
									title: '支付中',
								})
								if (result.content>0){
									let temp_money = Number(result.content)
									if (money>temp_money){
										db.collection("bank").doc(bank._id).update({
											data: {
												money: Math.floor((money-temp_money)*100)/100,
												rider: Math.floor((rider+temp_money)*100)/100
											}, success(){
												wx.showToast({
													title: '充值成功',
												})
												money = Math.floor((money-temp_money)*100)/100
												rider = Math.floor((rider+temp_money)*100)/100
												the.setData({
													money: money,
													rider: rider
												})
											}
										})
									} else {
										wx.cloud.callFunction({
											name: 'pay',
											data: {
												money_fee: parseFloat(temp_money).toFixed(2) * 100,  //以分计算，所以乘以100
												attach: 'anything',
												body: "瑶辞镖局.镖师押金充值"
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
													db.collection("bank").doc(bank._id).update({
														data: {
															rider: Math.floor((Number(rider) + temp_money)*100)/100
														}, success(){
															wx.showToast({
																title: '充值成功',
															})
															money = Math.floor((money-temp_money)*100)/100
															rider = Math.floor(temp_money*100)/100
															the.setData({
																money: money,
																rider: rider
															})
														}
													})
												}, fail() {  // 点击取消支付
													wx.hideLoading()
												}
											})
										})
									}
								} else {
									wx.showToast({
										title: '请正确填写金额',
										icon: "none"
									})
								}
							}
						}
					})
				}
			}
		})
	},

	// 提现，取出总金额
	take(){
		let the = this
		if (bank.payment_code){
			db.collection("take").where({_openid: user._openid, state: "待提现"}).count({
				success(to){
					if (to.total==0){
						wx.showModal({
							confirmText: '取出',
							editable: true,
							placeholderText: '取出金额',
							showCancel: true,
							title: '取出金额',
							success: (result) => {
								let take_money = Number(result.content)
								if (take_money>money){
									wx.showToast({
										title: '余额不足',
										icon: "none"
									})
								} else if (result.confirm) {
									wx.showLoading({
										title: '提现中'
									})
									db.collection("bank").doc(bank._id).get({
										success(res){
											bank = res.data
											if (take_money>=1 && bank.money>=take_money){
												db.collection("bank").doc(bank._id).update({
													data: {
														money: Math.floor((money-take_money)*100)/100,
													}, success(){
														db.collection("take").add({
															data: {
																money: Math.floor(take_money*100)/100,
																payment_code: bank.payment_code,
																user: user,
																date: new Date(),
																state: "待提现",
																say: "资金提现",
															}, success(){
																wx.hideLoading()
																wx.showModal({
																	content: '申请提交成功，提现将在周日到账',
																	showCancel: false
																})
																money = Math.floor((money-take_money)*100)/100
																the.setData({
																	money: money,
																	take_money: take_money,
																})
																the.get_take()
															}
														})
													}
												})
											} else {
												wx.showToast({
													title: '至少1元',
													icon: "none"
												})
											}
										}
									})
								}
							}
						})
					} else {
						wx.showToast({
							title: '已有提现在处理中',
							icon: "none"
						})
					}
				}
			})
		} else {
			wx.showModal({
				confirmText: '上传',
				content: '请上传你的微信收款二维码',
				showCancel: true,
				title: '提示',
				success: (result) => {
					if (result.confirm){
						the.add_code()
					}
				}
			})
		}
	},

	// 上传收款二维码
	add_code(){
		let the = this
		wx.chooseImage({
			count: 1,
			success: (result) => {
				wx.showLoading({
					title: '上传中',
				})
				wx.cloud.uploadFile({
					cloudPath: "收款码/" + user._openid + ".jpg",  // 云端名字
					filePath: result.tempFilePaths[0],
					success() {
						wx.showToast({
							title: '上传成功'
						})
						db.collection("bank").doc(bank._id).update({
							data: {
								payment_code: "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/收款码/" + user._openid+ ".jpg"
							}, success(){
								bank.payment_code = "cloud://tutor-0gg1frnj9b400134.7475-tutor-0gg1frnj9b400134-1317032109/收款码/" + user._openid+ ".jpg"
								the.setData({
									bank: bank
								})
							}
						})
					}
				})
			}
		})
	},

  // 预览图片
  previewImg: function () {
		let the = this
		wx.showActionSheet({
			itemList: ["查看收款码","更换收款码"],
			success: (result) => {
				if (result.tapIndex==0){
					var imgArr = [bank.payment_code];
					wx.previewImage({
						urls: imgArr,
					})
				} else if (result.tapIndex==1){
					the.add_code()
				}
			}
		})
	},

	/**
	 * 生命周期函数--监听页面初次渲染完成
	 */
	onReady: function () {

	},

  // 收藏
  onAddToFavorites(res) {
    return {
      title: '自定义收藏标题',
      imageUrl: '自定义收藏图片',
      query: 'collect=ture'  //	当前页面的query
    }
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
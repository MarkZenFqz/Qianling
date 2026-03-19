// pages/My/manager/manager.js
const db = wx.cloud.database()
const _ = db.command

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
		wx.hideShareMenu()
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
		let the = this
		db.collection("teacher").where({state: _.in(["审核中","修改审核中"]), course: true}).count({
			success(res){
				the.setData({
					teacher: res.total
				})
			}
		})
		db.collection("order").where({state: "待发货"}).count({
			success(res){
				the.setData({
					mall_order: res.total
				})
			}
		})
		db.collection("course").where({state: _.in(["教案准备中","教案准备完成，待上课"])}).count({
			success(res){
				the.setData({
					course_order: res.total
				})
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
	}
})
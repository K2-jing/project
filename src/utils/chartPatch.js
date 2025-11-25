import Chart from 'chart.js/auto';

// 保存原始的 destroy 方法
const originalDestroy = Chart.prototype.destroy;

// 重写 destroy 方法，添加安全保护
Chart.prototype.destroy = function() {
// 如果上下文已经不可用，直接返回
if (!this.ctx || !this.ctx.canvas) {
console.warn('Chart.js: Canvas context already destroyed, skipping destroy');
return;
}

try {
// 先停止所有动画
if (this.stop) {
this.stop();
}

// 清除动画状态
if (this._animations) {
this._animations.clear();
}

// 延迟调用原始 destroy 方法
setTimeout(() => {
try {
if (this.ctx && this.ctx.canvas) {
originalDestroy.call(this);
}
} catch (error) {
console.warn('Chart.js: Error in delayed destroy', error);
}
}, 50);

} catch (error) {
console.warn('Chart.js: Error during chart destruction', error);
}
};

// 重写 stop 方法
const originalStop = Chart.prototype.stop;
Chart.prototype.stop = function() {
try {
if (this.$animator) {
this.$animator._running = false;
}
originalStop.call(this);
} catch (error) {
console.warn('Chart.js: Error stopping chart', error);
}
};

export default Chart;
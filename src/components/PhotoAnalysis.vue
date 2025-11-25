<template>
  <div>
    <!-- 上传区域 - 上传后隐藏 -->
    <div v-if="!uploadedImage" class="photo-upload-area" @click="triggerUpload">
      <div class="upload-icon">
        <i class="icon icon-upload"></i>
      </div>
      <h3>点击上传面部照片</h3>
      <p>支持JPG、PNG格式，文件大小不超过5MB</p>
      <input type="file" ref="fileInput" id="photo-upload" accept="image/*" style="display: none" @change="handlePhotoUpload">
    </div>

    <!-- 图片显示和重新上传区域 -->
    <div v-if="uploadedImage">
      <div style="text-align: center; margin-bottom: 20px;">
        <img :src="uploadedImage" alt="上传的面部照片" style="max-width: 100%; max-height: 400px; border-radius: 8px;">
      </div>

      <!-- 重新上传按钮 -->
      <div style="text-align: center; margin-bottom: 20px;">
        <button @click="resetUpload" style="
          background: #6a82fb;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 5px;
          cursor: pointer;
          font-size: 14px;
        ">
          重新上传照片
        </button>
      </div>
    </div>

    <div v-if="analysisResult" class="analysis-result">
      <h3 class="result-title">皮肤分析结果</h3>

      <div class="feature-list">
        <div class="feature-item">
          <div class="feature-name">皮肤类型</div>
          <div class="feature-value">混合性皮肤</div>
        </div>
        <div class="feature-item">
          <div class="feature-name">肤色均匀度</div>
          <div class="feature-value">中度不均匀</div>
        </div>
        <div class="feature-item">
          <div class="feature-name">皱纹等级</div>
          <div class="feature-value">轻度</div>
        </div>
        <div class="feature-item">
          <div class="feature-name">毛孔状况</div>
          <div class="feature-value">中度粗大</div>
        </div>
        <div class="feature-item">
          <div class="feature-name">色素沉着</div>
          <div class="feature-value">轻度</div>
        </div>
        <div class="feature-item">
          <div class="feature-name">皮肤弹性</div>
          <div class="feature-value">良好</div>
        </div>
      </div>

      <h3 class="result-title">推荐医美方案</h3>
      <p>基于您的皮肤分析结果，我们推荐以下医美方案：</p>
      <ul style="margin: 15px 0; padding-left: 20px;">
        <li><strong>光子嫩肤</strong>：改善肤色不均和色素沉着问题</li>
        <li><strong>微针治疗</strong>：收缩毛孔，促进胶原蛋白再生</li>
        <li><strong>水光针</strong>：深层补水，改善皮肤质地</li>
      </ul>

      <!-- 新增：预期效果 -->
      <h3 class="result-title">预期改善效果</h3>
      <div style="background: #f0f7ff; padding: 20px; border-radius: 8px; border-left: 4px solid #6a82fb;">
        <p style="margin-bottom: 15px; color: #2c3e50; font-weight: 500;">完成推荐方案后，您的皮肤预计将获得以下改善：</p>
        <ul style="color: #4a5568; line-height: 1.8;">
          <li><strong>肤色均匀度提升 60-70%</strong> - 面部色斑和暗沉明显减少</li>
          <li><strong>毛孔粗大改善 50-60%</strong> - T区毛孔更加细腻</li>
          <li><strong>皮肤含水量增加 80%</strong> - 肌肤更加水润有光泽</li>
          <li><strong>细纹减少 40-50%</strong> - 眼周和额头细纹明显改善</li>
          <li><strong>皮肤弹性提升 30%</strong> - 肌肤更加紧致有弹性</li>
        </ul>
        <p style="margin-top: 15px; color: #718096; font-size: 14px;">
          * 以上为平均改善效果，具体效果因人而异，建议按疗程进行治疗
        </p>
      </div>

      <div class="reference">
        <sup>[1]</sup> Dermatologic Surgery, 2024, Assessment of Facial Skin Quality
        <sup>[2]</sup> 《中华医学美容杂志》2025年皮肤光电治疗专家共识
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PhotoAnalysis',
  data() {
    return {
      uploadedImage: null,
      analysisResult: false
    }
  },
  methods: {
    triggerUpload() {
      this.$refs.fileInput.click()
    },
    handlePhotoUpload(event) {
      const file = event.target.files[0]
      if (file) {
        // 验证文件大小
        if (file.size > 5 * 1024 * 1024) {
          alert('文件大小不能超过5MB')
          return
        }

        // 验证文件类型
        const fileTypes = ['image/jpeg', 'image/png', 'image/gif']
        if (!fileTypes.includes(file.type)) {
          alert('请上传JPG、PNG或GIF格式的图片')
          return
        }

        const reader = new FileReader()
        reader.onload = (e) => {
          this.uploadedImage = e.target.result
          this.analysisResult = false

          // 模拟分析过程
          setTimeout(() => {
            this.analysisResult = true
          }, 2000)
        }
        reader.readAsDataURL(file)
      }
    },
    resetUpload() {
      this.uploadedImage = null
      this.analysisResult = false
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = ''
      }
    }
  }
}
</script>
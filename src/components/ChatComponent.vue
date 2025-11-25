<template>
  <div class="app-container">
    <!-- 聊天主区域 -->
    <div class="chat-section">


      <div class="chat-container">
        <div
            class="chat-messages"
            ref="chatContainer"
            @click="handleMessageClick"
        >
          <!-- 欢迎信息 -->
          <div class="welcome-message">
            <h3>欢迎使用科宏医美智能诊疗系统</h3>
            <p>我是您的智能医美顾问，可以为您提供专业的医美咨询、治疗方案建议和个性化美学设计。</p>
          </div>

          <!-- 初始机器人消息 -->
          <div class="message bot-message">
            <div class="message-content">
              您好！我是科宏医美智能诊疗系统，请点击下方问题或直接输入您的问题。
            </div>
          </div>

          <!-- 聊天消息列表 -->
          <div
              v-for="(message, index) in chatMessages"
              :key="`message-${index}`"
              class="message"
              :class="messageClass(message.type)"
          >
            <div class="message-content" v-html="message.content"></div>
          </div>

          <!-- 快捷问题区域 -->
          <div class="quick-questions-integrated">
            <div class="questions-subtle-title">您可能想了解：</div>
            <div class="question-buttons-integrated">
              <button
                  v-for="(question, index) in quickQuestions"
                  :key="`question-${index}`"
                  class="question-btn-integrated"
                  @click="selectQuestion(question)"
                  :disabled="isLoading"
              >
                {{ question.text }}
              </button>
            </div>
          </div>
        </div>

        <!-- 聊天输入框 -->
        <div class="chat-input">
          <input
              type="text"
              placeholder="请输入您的问题..."
              v-model="chatInput"
              @keyup.enter="sendMessage"
              :disabled="isLoading"
          >
          <button
              @click="sendMessage"
              :disabled="isLoading || !chatInput.trim()"
              class="send-button"
          >
            <span class="icon-send" :class="{ loading: isLoading }">
              {{ isLoading ? '⏳' : '→' }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 参考文献侧边栏 -->
    <div class="citation-sidebar">
      <div class="citation-header">
        <h2>参考文献</h2>
        <p>点击消息中的角标查看详情</p>
      </div>

      <div class="citation-content">
        <!-- 空状态 -->
        <div v-if="activeCitations.length === 0" class="citation-placeholder">
          <span class="placeholder-icon">📚</span>
          <p>点击消息中的文献角标<br>查看详细文献信息</p>
        </div>

        <!-- 文献列表 -->
        <div v-else class="citation-list">
          <div
              v-for="citation in activeCitations"
              :key="citation.key"
              class="citation-item"
          >
            <h4>参考文献 {{ citation.index }}</h4>
            <p>{{ citation.content }}</p>
            <div class="citation-actions">
              <a
                  :href="citation.link"
                  class="citation-link-btn"
                  target="_blank"
                  @click="trackCitationClick(citation.key)"
                  :title="`打开PDF: ${citation.filename}`"
              >
                <span class="link-icon">📄</span> 查看原文
              </a>
              <button
                  @click="removeCitation(citation.key)"
                  class="citation-close-btn"
              >
                <span class="close-icon">×</span> 关闭
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, nextTick, onMounted, computed } from 'vue'

export default {
  name: 'ChatComponent',
  setup() {
    // 响应式数据
    const chatInput = ref('')
    const chatContainer = ref(null)
    const chatMessages = ref([])
    const activeCitations = ref([])
    const isLoading = ref(false)

    // 文献数据库 - 使用英文文件名
    const literatureDatabase = {
      '文献1': {
        content: 'AA Signature基于求美者个性化需求的诊疗流程 - 艾尔建学苑, 2024',
        link: '/pdf/AA-Signature-Treatment-Process.pdf',
        filename: 'AA-Signature-Treatment-Process.pdf'
      },
      '文献2': {
        content: 'Narurkar VA et al. A Comprehensive Approach to Multimodal Facial Aesthetic Treatment: Injection Techniques and Treatment Characteristics From the HARMONY Study. Dermatol Surg. 2016;42:S177-S191',
        link: '/pdf/Narurkar-2016-HARMONY-Study.pdf',
        filename: 'Narurkar-2016-HARMONY-Study.pdf'
      },
      '文献3': {
        content: '咬肌突出规范化评估及A型肉毒毒素规范应用 - 中国美容整形外科杂志, 2025年5月第36卷第5期',
        link: '/pdf/Masseter-Assessment-Botox-Standards.pdf',
        filename: 'Masseter-Assessment-Botox-Standards.pdf'
      }
    }

    // 快捷问题列表
    const quickQuestions = ref([
      {
        text: '基于AA Signature诊疗流程，如何为求美者制定个性化医美方案？',
        answer: `基于AA Signature诊疗流程，个性化医美方案的制定需依托"三维评估-动态设计-全程管理"的系统化框架<sup class="citation-link" data-citation="文献1">[1]</sup>。<br><br>
<strong>评估阶段采用多模态技术整合数据：</strong><br>
• 美学评估：通过VISIA皮肤检测仪获取斑点、皱纹等量化指标，结合面部比例分析（如"三庭五眼"）确定美学缺陷<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 功能评估：运用动态视频分析记录咬肌、额肌等表情肌的运动模式，重点关注咀嚼时的肌肉收缩幅度<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 心理评估：采用体象障碍自评量表（SDS）和半结构化访谈，识别"过度追求完美"等非理性需求，必要时联合心理干预<sup class="citation-link" data-citation="文献1">[1]</sup><br><br>
<strong>方案设计遵循"分层治疗"原则：</strong><br>
• 轻度咬肌肥大：采用A型肉毒毒素注射（50-75U）联合射频紧肤<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 中度肥大：选择"肉毒毒素+透明质酸填充下颌缘"联合方案<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 重度肥大伴随骨骼异常：建议正颌手术联合肌肉调整<sup class="citation-link" data-citation="文献1">[1]</sup><br><br>
<strong>术后管理强调动态调整：</strong><br>
• 24小时内通过智能穿戴设备监测肿胀度，48小时远程随访<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 2周时根据咬肌萎缩情况调整治疗间隔（通常4-6个月一次）<sup class="citation-link" data-citation="文献1">[1]</sup><br>
• 建立12个月疗效数据库，对比不同剂量组维持时间，为方案优化提供依据<sup class="citation-link" data-citation="文献1">[1]</sup>`,
        citations: ['文献1']
      },
      {
        text: 'A型肉毒毒素注射咬肌的规范化操作要点是什么？',
        answer: `规范化操作需严格执行"评估-剂量-安全"三步法。<br><br>
<strong>术前评估结合触诊与影像学：</strong><br>
• 嘱求美者咬紧牙关，拇指指腹沿下颌角至颧骨下方触诊，记录咬肌最厚点位置<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 超声检查采用7.5MHz探头，测量肌肉静止期与收缩期厚度差（正常参考值：女性10-15mm，男性12-18mm）<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 标记下颌神经分支，避免注射位点距离神经＜5mm<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 禁忌症筛查需排除妊娠、重症肌无力及对白蛋白过敏者，近期使用氨基糖苷类抗生素者需停药2周<sup class="citation-link" data-citation="文献2">[2]</sup><br><br>
<strong>剂量计算采用"体重-肌肉厚度"双因素模型：</strong><br>
• 体重＜50kg者，每1mm肌肉厚度对应1U剂量<br>
• 50-60kg者对应1.2U/mm<br>
• ＞60kg者对应1.5U/mm<br>
• 例如中度肥大（18mm）且体重55kg者，总剂量为18×1.2=21.6U，分3点注射<sup class="citation-link" data-citation="文献3">[3]</sup><br><br>
<strong>注射位点采用"三区四点法"：</strong><br>
• 前区（前缘浅层）、中区（肌腹中央中层）、后区（下颌角深层）<br>
• 每点注射0.1ml，深度2-3mm（进针长度约针头1/2）<sup class="citation-link" data-citation="文献2">[2]</sup><br><br>
<strong>安全操作执行"回抽-推注-按压"三步：</strong><br>
• 进针后回抽无血方可推药，推注时间10秒/点<br>
• 完毕用无菌纱布按压5分钟（压力20-30mmHg）<sup class="citation-link" data-citation="文献2">[2]</sup>`,
        citations: ['文献2', '文献3']
      },
      {
        text: '如何科学评估咬肌肥大的程度及注射后的疗效？',
        answer: `科学评估体系包含"术前分级-术中监测-术后随访"三环节。<br><br>
<strong>术前分级采用"视觉-触诊-超声"三维标准：</strong><br>
• 视觉评估根据静态正面照分4级（1级：仅收缩期可见；4级：静止期突出）<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 触诊测量咬肌收缩硬度（软/中/硬）<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 超声采用"双平面测量法"，在浅层（皮下3mm）和深层（皮下8mm）各取3点，取平均值作为厚度值<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 三者结果不一致时以超声为准（如视觉2级但超声20mm，按中度肥大处理）<sup class="citation-link" data-citation="文献3">[3]</sup><br><br>
<strong>术后疗效判定结合主客观指标：</strong><br>
• 主观满意度采用10分制VAS评分，≥7分为"有效"，记录"下颌线清晰度"等分项评分<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 客观指标包括超声测量的咬肌厚度变化（术后12周减少≥20%为显著有效）<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• MRI体积变化及咀嚼效率（咬合力：女性25-35kg，男性35-50kg）<sup class="citation-link" data-citation="文献3">[3]</sup><br><br>
<strong>长期随访设置关键时间点：</strong><br>
• 4周评估早期萎缩效果，关注厚度变化率<br>
• 12周评估稳定期疗效，对比注射位点萎缩均匀度<br>
• 6个月预测维持时间，结合年龄制定后续计划（＜35岁约6个月/次，＞35岁约4个月/次）<sup class="citation-link" data-citation="文献3">[3]</sup><br>
• 随访数据录入标准化数据库，采用Kaplan-Meier法绘制疗效曲线，为剂量优化提供依据<sup class="citation-link" data-citation="文献3">[3]</sup>`,
        citations: ['文献3']
      }
    ])

    // 计算属性
    const hasActiveCitations = computed(() => activeCitations.value.length > 0)
    const canSendMessage = computed(() => chatInput.value.trim() && !isLoading.value)

    // 方法
    const messageClass = (type) => {
      return type === 'user' ? 'user-message' : 'bot-message'
    }

    const handleMessageClick = (event) => {
      const citationLink = event.target.closest('.citation-link')
      if (citationLink) {
        event.stopPropagation()
        const citationKey = citationLink.dataset.citation
        addCitation(citationKey)
      }
    }

    const addCitation = (citationKey) => {
      if (literatureDatabase[citationKey]) {
        const existingIndex = activeCitations.value.findIndex(item => item.key === citationKey)
        if (existingIndex === -1) {
          const citationInfo = literatureDatabase[citationKey]
          activeCitations.value.push({
            key: citationKey,
            content: citationInfo.content,
            link: citationInfo.link,
            filename: citationInfo.filename,
            index: Object.keys(literatureDatabase).indexOf(citationKey) + 1
          })
        }
      }
    }

    const removeCitation = (citationKey) => {
      const index = activeCitations.value.findIndex(item => item.key === citationKey)
      if (index !== -1) {
        activeCitations.value.splice(index, 1)
      }
    }

    const trackCitationClick = (citationKey) => {
      console.log('文献被点击:', citationKey)
      // 这里可以添加统计代码
    }

    const selectQuestion = async (question) => {
      if (isLoading.value) return

      chatMessages.value.push({
        type: 'user',
        content: question.text
      })

      isLoading.value = true
      await scrollToBottom()

      setTimeout(() => {
        chatMessages.value.push({
          type: 'bot',
          content: question.answer,
          citations: question.citations
        })
        isLoading.value = false
        scrollToBottom()
      }, 800)
    }

    const sendMessage = async () => {
      if (!canSendMessage.value) return

      const message = chatInput.value.trim()
      chatMessages.value.push({
        type: 'user',
        content: message.replace(/\n/g, '<br>')
      })

      chatInput.value = ''
      isLoading.value = true
      await scrollToBottom()

      setTimeout(() => {
        // 修改点：更新默认回复内容
        const responseContent = '感谢您的咨询。作为科宏医美智能体，我可以为您提供专业的医美建议。请详细描述您的需求或问题，我会基于最新的医学研究和临床指南为您提供个性化建议。'
        chatMessages.value.push({
          type: 'bot',
          content: responseContent,
          citations: []
        })
        isLoading.value = false
        scrollToBottom()
      }, 1000)
    }

    const scrollToBottom = async () => {
      await nextTick()
      if (chatContainer.value) {
        chatContainer.value.scrollTop = chatContainer.value.scrollHeight
      }
    }

    // 生命周期
    onMounted(() => {
      scrollToBottom()
    })

    return {
      // 响应式数据
      chatInput,
      chatMessages,
      chatContainer,
      quickQuestions,
      activeCitations,
      isLoading,

      // 计算属性
      hasActiveCitations,
      canSendMessage,

      // 方法
      sendMessage,
      selectQuestion,
      handleMessageClick,
      removeCitation,
      trackCitationClick,
      messageClass
    }
  }
}
</script>

<style scoped>
/* 重置样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 主容器 */
.app-container {
  display: flex;
  max-width: 1600px;
  margin: 20px auto;
  padding: 0 20px;
  gap: 20px;
  height: calc(100vh - 40px);
}

/* 聊天区域 */
.chat-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  min-width: 0;
}

/* 修改点：标题栏增加透明度 */
.chat-header {
  background: linear-gradient(135deg, #a8d8ea 0%, #87ceeb 100%);
  background-color: rgba(168, 216, 234, 0.8); /* 半透明背景色 */
  opacity: 0.9; /* 整体透明度（0-1之间，值越小越透明） */
  color: #2c3e50;
  padding: 24px 20px;
  text-align: center;
}

.chat-header h1 {
  font-size: 24px;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.chat-header p {
  opacity: 0.9;
  font-size: 14px;
  margin: 0;
}

.chat-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
  display: flex;
  flex-direction: column;
}

/* 欢迎消息 */
.welcome-message {
  text-align: center;
  padding: 24px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 12px;
  margin-bottom: 20px;
  border: 1px solid #e1e8ed;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.welcome-message h3 {
  color: #2c3e50;
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
}

.welcome-message p {
  color: #5d6d7e;
  font-size: 14px;
  line-height: 1.6;
}

/* 消息样式 */
.message {
  margin-bottom: 20px;
  max-width: 85%;
  display: flex;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.user-message {
  justify-content: flex-end;
  margin-left: auto;
}

.bot-message {
  justify-content: flex-start;
}

.message-content {
  padding: 16px 20px;
  border-radius: 18px;
  word-break: break-word;
  font-size: 15px;
  line-height: 1.6;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  position: relative;
}

.user-message .message-content {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.bot-message .message-content {
  background: white;
  color: #2c3e50;
  border: 1px solid #e1e8ed;
  border-bottom-left-radius: 4px;
}

/* 快捷问题 */
.quick-questions-integrated {
  margin-top: auto;
  padding: 20px 0 0 0;
  border-top: 1px solid rgba(52, 152, 219, 0.1);
}

.questions-subtle-title {
  font-weight: 500;
  color: #64748b;
  margin-bottom: 16px;
  font-size: 14px;
  text-align: center;
}

.question-buttons-integrated {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.question-btn-integrated {
  background: white;
  border: 1px solid rgba(52, 152, 219, 0.2);
  border-radius: 12px;
  padding: 16px 20px;
  text-align: left;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #475569;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
  overflow: hidden;
}

.question-btn-integrated:hover:not(:disabled) {
  background: rgba(52, 152, 219, 0.05);
  border-color: rgba(52, 152, 219, 0.4);
  color: #2c3e50;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(52, 152, 219, 0.15);
}

.question-btn-integrated:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.question-btn-integrated:active:not(:disabled) {
  transform: translateY(0);
}

/* 输入区域 */
.chat-input {
  display: flex;
  padding: 20px;
  border-top: 1px solid #e1e8ed;
  background-color: white;
  gap: 12px;
}

.chat-input input {
  flex: 1;
  padding: 16px 20px;
  border: 1px solid #e1e8ed;
  border-radius: 12px;
  outline: none;
  font-size: 15px;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.chat-input input:focus {
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
  background: white;
}

.chat-input input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.send-button {
  padding: 16px 24px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 60px;
  font-weight: 600;
}

.send-button:hover:not(:disabled) {
  background: #2980b9;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.send-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.send-button:active:not(:disabled) {
  transform: translateY(0);
}

.icon-send.loading {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 参考文献侧边栏 */
.citation-sidebar {
  width: 320px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.citation-header {
  background: linear-gradient(135deg, #a8d8ea 0%, #87ceeb 100%);
  color: #2c3e50;
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid rgba(0,0,0,0.05);
}

.citation-header h2 {
  font-size: 20px;
  margin: 0 0 8px 0;
  font-weight: 600;
}

.citation-header p {
  color: rgba(44, 62, 80, 0.8);
  font-size: 13px;
  margin: 0;
}

.citation-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

.citation-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.citation-item {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  animation: slideIn 0.3s ease;
  position: relative;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.citation-item h4 {
  color: #2c3e50;
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.citation-item h4:before {
  content: "📚";
  font-size: 14px;
}

.citation-item p {
  color: #5d6d7e;
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.6;
}

.citation-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.citation-link-btn {
  background: linear-gradient(135deg, #90EE90 0%, #7CCD7C 100%);
  color: #2c3e50;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.citation-link-btn:hover {
  background: linear-gradient(135deg, #7CCD7C 0%, #6AB06A 100%);
  color: #2c3e50;
  text-decoration: none;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(144, 238, 144, 0.3);
}

.citation-close-btn {
  background: rgba(149, 165, 166, 0.6);
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.citation-close-btn:hover {
  background: rgba(127, 140, 141, 0.8);
  transform: translateY(-1px);
}

.citation-placeholder {
  text-align: center;
  color: #95a5a6;
  padding: 60px 20px;
}

.placeholder-icon {
  font-size: 48px;
  margin-bottom: 16px;
  display: block;
  opacity: 0.5;
}

.citation-placeholder p {
  font-size: 15px;
  line-height: 1.6;
}

/* 滚动条样式 */
.chat-messages::-webkit-scrollbar,
.citation-content::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-track,
.citation-content::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.chat-messages::-webkit-scrollbar-thumb,
.citation-content::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.chat-messages::-webkit-scrollbar-thumb:hover,
.citation-content::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .app-container {
    flex-direction: column;
    height: auto;
  }

  .citation-sidebar {
    width: 100%;
    margin-top: 20px;
    height: 400px;
  }
}

@media (max-width: 768px) {
  .app-container {
    padding: 0 12px;
    margin: 12px auto;
  }

  .message {
    max-width: 95%;
  }

  .question-buttons-integrated {
    flex-direction: column;
  }

  .chat-input {
    padding: 16px;
  }

  .citation-sidebar {
    height: 350px;
  }
}

@media (max-width: 480px) {
  .chat-header {
    padding: 20px 16px;
  }

  .chat-header h1 {
    font-size: 20px;
  }

  .welcome-message {
    padding: 20px;
  }

  .message-content {
    padding: 14px 16px;
    font-size: 14px;
  }
}
</style>

<style>
/* 全局文献链接样式 */
.citation-link {
  color: #3498db;
  font-weight: bold;
  font-size: 0.75em;
  cursor: pointer;
  position: relative;
  top: -0.5em;
  left: 0.1em;
  text-decoration: none;
  transition: all 0.3s ease;
  background: rgba(52, 152, 219, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
  margin: 0 2px;
}

.citation-link:hover {
  color: #2980b9;
  background: rgba(52, 152, 219, 0.2);
  transform: scale(1.1);
}
</style>
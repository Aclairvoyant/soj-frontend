<template>
  <div class="login-form-wrapper">
    <div class="form-card">
      <div class="form-header">
        <div class="form-logo">
          <img src="@/assets/oj-logo.png" alt="logo" width="48" height="48" />
    </div>
        <h2 class="form-title">
          {{ formStatus ? "欢迎回来" : "创建账号" }}
        </h2>
        <p class="form-subtitle">
          {{ formStatus ? "登录你的SOJ账户" : "加入我们的编程社区" }}
        </p>
      </div>
      

      
    <a-form
        ref="loginFormRef"
        :model="userInfo"
        class="login-form"
        layout="vertical"
        @submit="handleSubmit"
    >
        <!-- 用户名和密码登录 -->
        <div v-if="formStatus && !isEmailLogin" class="form-section">
        <a-form-item
            field="userAccount"
            :rules="[{ required: true, message: '用户名不能为空' }]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
            <a-input 
              v-model="userInfo.userAccount" 
              placeholder="请输入用户名"
              size="large"
              class="form-input"
            >
            <template #prefix>
                <icon-user class="input-icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
            field="userPassword"
            :rules="[
            { required: true, message: '密码不能为空' },
            { minLength: 8, message: '密码不少于 8 位' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
          <a-input-password
              v-model="userInfo.userPassword"
              placeholder="请输入密码"
              allow-clear
                size="large"
                class="form-input"
          >
            <template #prefix>
                <icon-lock class="input-icon" />
            </template>
          </a-input-password>
        </a-form-item>
      </div>
        
        <!-- 邮箱登录 -->
        <div v-if="formStatus && isEmailLogin" class="form-section">
        <a-form-item
            field="email"
            :rules="[
            { required: true, message: '邮箱账号不能为空' },
                { type: 'email', message: '请输入正确的邮箱' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
            <a-input 
              v-model="userInfo.email" 
              placeholder="请输入邮箱账号"
              size="large"
              class="form-input"
            >
            <template #prefix>
                <icon-email class="input-icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
            field="emailCode"
            :rules="[
            { required: true, message: '验证码不能为空' },
            { length: 6, message: '验证码为6位' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
          <a-input-search
              v-model="userInfo.emailCode"
              placeholder="请输入验证码"
              allow-clear
              :button-text="captchaTextRender"
              search-button
              @search="handleSendCaptcha(userInfo.email, 'login')"
                :button-props="{ disabled: !isAllowCount, size: 'large' }"
                size="large"
                class="form-input"
          >
            <template #prefix>
                <icon-safe class="input-icon" />
            </template>
          </a-input-search>
        </a-form-item>
      </div>
        
        <!-- 用户注册 -->
        <div v-if="!formStatus" class="form-section">
        <a-form-item
            field="userAccount"
            :rules="[{ required: true, message: '用户名不能为空' }]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
            <a-input 
              v-model="userInfo.userAccount" 
              placeholder="请输入用户名"
              size="large"
              class="form-input"
            >
            <template #prefix>
                <icon-user class="input-icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
            field="userPassword"
            :rules="[
            { required: true, message: '密码不能为空' },
            { minLength: 8, message: '密码不少于 8 位' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
          <a-input-password
              v-model="userInfo.userPassword"
              placeholder="请输入密码"
              allow-clear
                size="large"
                class="form-input"
          >
            <template #prefix>
                <icon-lock class="input-icon" />
            </template>
          </a-input-password>
        </a-form-item>
        <a-form-item
            field="checkPassword"
            :rules="[
            { required: true, message: '请再次输入密码' },
            { validator: validPassword, required: true },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
          <a-input-password
              v-model="userInfo.checkPassword"
              placeholder="请再次输入密码"
              allow-clear
                size="large"
                class="form-input"
          >
            <template #prefix>
                <icon-lock class="input-icon" />
            </template>
          </a-input-password>
        </a-form-item>
        <a-form-item
            field="email"
            :rules="[
            { required: true, message: '邮箱账号不能为空' },
                { type: 'email', message: '请输入正确的邮箱' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
            <a-input 
              v-model="userInfo.email" 
              placeholder="请输入邮箱账号"
              size="large"
              class="form-input"
            >
            <template #prefix>
                <icon-email class="input-icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
            field="emailCode"
            :rules="[
            { required: true, message: '验证码不能为空' },
            { length: 6, message: '验证码为6位' },
          ]"
            :validate-trigger="['change', 'blur', 'input']"
            hide-label
        >
          <a-input-search
              v-model="userInfo.emailCode"
              placeholder="请输入验证码"
              allow-clear
              :button-text="captchaTextRender"
              search-button
              @search="handleSendCaptcha(userInfo.email, 'register')"
                :button-props="{ disabled: !isAllowCount, size: 'large' }"
                size="large"
                class="form-input"
          >
            <template #prefix>
                <icon-safe class="input-icon" />
            </template>
          </a-input-search>
        </a-form-item>
      </div>
        
        <div class="form-actions">
          <div v-if="formStatus" class="login-actions">
            <a-link @click="changeLoginMethod" class="action-link">
              {{ isEmailLogin ? "账号密码登录" : "邮箱登录" }}
          </a-link>
            <a-link @click="openForgetPasswordModal" class="action-link">
              忘记密码?
            </a-link>
        </div>
          
        <a-button
            v-if="formStatus"
            type="primary"
            html-type="submit"
            long
              size="large"
            :loading="loading"
              class="submit-btn"
        >
            <template #icon>
              <icon-login />
            </template>
          登录
        </a-button>
          
          <div v-if="!formStatus" class="register-actions">
          <a-link
              @click="setFormMode(true)"
                class="action-link"
            >
              已有账号? 去登录
          </a-link>
        </div>
          
        <a-button v-if="formStatus" type="outline" long size="large" class="register-btn" @click="setFormMode(false)">
          <template #icon><icon-user-add /></template>
          注册账号
        </a-button>
        <a-button v-else type="primary" html-type="submit" long size="large" class="submit-btn" :loading="loading">
          <template #icon><icon-user-add /></template>
          创建账号
        </a-button>
        </div>
    </a-form>
    </div>
    
    <!-- 忘记密码模态框 -->
    <a-modal 
      v-model:visible="forgetPasswordModalVisible" 
      :footer="false"
      class="forget-password-modal"
      width="400px"
    >
      <template #title>
        <div class="modal-title">
          <icon-lock class="modal-icon" />
        重置密码
        </div>
      </template>
      <div class="modal-content">
        <a-form
            ref="forgetPasswordFormRef"
            :model="forgetPasswordForm"
            @submit="handleSubmitForgetPassword"
        >
          <a-form-item
              field="email"
              :rules="[
                { required: true, message: '邮箱账号不能为空' },
                { type: 'email', message: '请输入正确的邮箱' }
              ]"
              :validate-trigger="['change', 'blur', 'input']"
              hide-label
          >
            <a-input 
              v-model="forgetPasswordForm.email" 
              placeholder="请输入注册邮箱"
              size="large"
              class="form-input"
            >
              <template #prefix>
                <icon-email class="input-icon" />
              </template>
            </a-input>
          </a-form-item>
          <a-form-item
              field="emailCode"
              :rules="[
                { required: true, message: '验证码不能为空' },
                { length: 6, message: '验证码为6位' }
              ]"
              :validate-trigger="['change', 'blur', 'input']"
              hide-label
          >
            <a-input-search
                v-model="forgetPasswordForm.emailCode"
                placeholder="请输入验证码"
                allow-clear
                :button-text="captchaTextRender"
                search-button
                @search="handleSendCaptcha(forgetPasswordForm.email, 'reset')"
                :button-props="{ disabled: !isAllowCount, size: 'large' }"
                size="large"
                class="form-input"
            >
              <template #prefix>
                <icon-safe class="input-icon" />
              </template>
            </a-input-search>
          </a-form-item>
          <a-form-item
              field="userPassword"
              :rules="[
                { required: true, message: '新密码不能为空' },
                { minLength: 8, message: '密码不少于 8 位' }
              ]"
              :validate-trigger="['change', 'blur', 'input']"
              hide-label
          >
            <a-input-password 
              v-model="forgetPasswordForm.userPassword" 
              placeholder="请输入新密码"
              size="large"
              class="form-input"
            >
              <template #prefix>
                <icon-lock class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>
          <a-form-item
              field="checkPassword"
              :rules="[
                { required: true, message: '请再次输入密码' },
                { validator: validConfirmPassword, required: true }
              ]"
              :validate-trigger="['change', 'blur', 'input']"
              hide-label
          >
            <a-input-password 
              v-model="forgetPasswordForm.checkPassword" 
              placeholder="请再次输入密码"
              size="large"
              class="form-input"
            >
              <template #prefix>
                <icon-lock class="input-icon" />
              </template>
            </a-input-password>
          </a-form-item>
          <div class="modal-actions">
            <a-button 
              type="primary" 
              html-type="submit" 
              long 
              size="large"
              :loading="loading"
              class="submit-btn"
            >
              重置密码
            </a-button>
          </div>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted, computed } from "vue";
import type { FormInstance } from "@arco-design/web-vue";
import {useRouter} from "vue-router";
import type { ValidatedError } from "@arco-design/web-vue/es/form/interface";
import {useUserStore} from "@/stores";
import useLoading from "@/hooks/loading";
import message from "@arco-design/web-vue/es/message";
import {Service} from "../../../generated";

const router = useRouter();
const formStatus = ref(true);
const { loading, setLoading } = useLoading();
const isEmailLogin = ref(false);
const userStore = useUserStore();
const loginFormRef = ref<FormInstance>();
const forgetPasswordModalVisible = ref(false);
const forgetPasswordForm = reactive({ email: "", emailCode: "", userPassword: "", checkPassword: "" });
const userInfo = reactive({ userAccount: "", userPassword: "", checkPassword: "", email: "", emailCode: "" });
type FormResult = { errors?: Record<string, ValidatedError> };

const openForgetPasswordModal = () => { forgetPasswordModalVisible.value = true; };

const handleSubmitForgetPassword = async ({ errors }: FormResult) => {
  if (errors || loading.value) return;
  setLoading(true);
  try {
    const res = await Service.forgetPasswordUsingPost(forgetPasswordForm);
    if (res.code !== 200) {
      message.error(res.message || "密码重置失败");
      return;
    }
    message.success("密码重置成功");
    forgetPasswordModalVisible.value = false;
    Object.assign(forgetPasswordForm, { email: "", emailCode: "", userPassword: "", checkPassword: "" });
  } catch {
    message.error("密码重置失败，请重试");
  } finally {
    setLoading(false);
  }
};

const cooldownKey = "soj:captcha:expiresAt";
const readExpiry = () => Number(localStorage.getItem(cooldownKey)) || 0;
const expiresAt = ref(readExpiry());
const now = ref(Date.now());
const remaining = computed(() => Math.max(0, Math.ceil((expiresAt.value - now.value) / 1000)));
const sendingCode = ref(false);
const isAllowCount = computed(() => !sendingCode.value && remaining.value === 0);
const captchaTextRender = computed(() => remaining.value ? `${remaining.value} 秒后重发` : sendingCode.value ? "发送中" : "发送验证码");
let clock: number | undefined;
function syncCooldown() {
  now.value = Date.now();
  expiresAt.value = readExpiry();
  if (remaining.value && clock === undefined) clock = window.setInterval(syncCooldown, 500);
  else if (!remaining.value && clock !== undefined) {
    window.clearInterval(clock);
    clock = undefined;
  }
}
onMounted(() => { syncCooldown(); window.addEventListener("storage", syncCooldown); });
onUnmounted(() => { window.clearInterval(clock); window.removeEventListener("storage", syncCooldown); });

const handleSendCaptcha = async (email: string, purpose: "login" | "register" | "reset") => {
  syncCooldown();
  if (!isAllowCount.value) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    message.error("请输入正确的邮箱");
    return;
  }
  sendingCode.value = true;
  try {
    const res = await Service.sendMailCodeUsingGet(email.trim(), purpose);
    if (res.code !== 200) {
      message.error(res.message || "验证码发送失败");
      return;
    }
    localStorage.setItem(cooldownKey, String(Date.now() + 60_000));
    syncCooldown();
    message.success("验证码发送成功");
  } catch {
    message.error("验证码发送失败，请重试");
  } finally {
    sendingCode.value = false;
  }
};

function setFormMode(login: boolean) {
  loginFormRef.value?.resetFields();
  formStatus.value = login;
}
const handleSubmit = async ({ errors }: FormResult) => {
  if (errors || loading.value) return;
  setLoading(true);
  try {
    if (!formStatus.value) {
      const res = await Service.userRegisterUsingPost(userInfo);
      if (res.code !== 200) {
        message.error(res.message || "注册失败");
        return;
      }
      setFormMode(true);
      message.success("注册成功");
      return;
    }
    const res = isEmailLogin.value
      ? await Service.loginByMailUsingPost({ email: userInfo.email, emailCode: userInfo.emailCode })
      : await Service.userLoginUsingPost({ userAccount: userInfo.userAccount, userPassword: userInfo.userPassword });
    if (res.code !== 200 || !res.data?.id) {
      message.error(res.message || "登录失败");
      return;
    }
    await userStore.getLoginUser(res);
    const target = router.currentRoute.value.query.redirect;
    const local = typeof target === "string" && target.startsWith("/") && !target.startsWith("//") && !target.includes("\\");
    await router.replace(local ? target : "/");
    message.success("登录成功");
  } catch {
    message.error(formStatus.value ? "登录失败，请重试" : "注册失败，请重试");
  } finally {
    setLoading(false);
  }
};

/**
 * 校验密码是否一致
 * @param value
 * @param callback
 */
const validPassword = (value: any, callback: any) => {
  if (value === "") {
    callback("请再次输入密码");
  } else if (value !== userInfo.userPassword) {
    callback("两次密码输入不一致");
  } else {
    callback();
  }
};

const validConfirmPassword = (value: any, callback: any) => {
  if (value === "") {
    callback("请再次输入密码");
  } else if (value !== forgetPasswordForm.userPassword) {
    callback("两次密码输入不一致");
  } else {
    callback();
  }
};

/**
 * 更换登录方式
 */
const changeLoginMethod = () => {
  isEmailLogin.value = !isEmailLogin.value;
  //重置表单数据
  loginFormRef.value?.resetFields();
};
</script>

<style lang="less" scoped>
.login-form-wrapper {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
}

.form-card {
  background: var(--soj-bg-surface);
  border-radius: var(--soj-radius-lg);
  padding: 32px 28px;
  box-shadow: var(--soj-shadow-sm);
  border: 1px solid var(--soj-border);
}

.form-header {
  text-align: center;
  margin-bottom: 24px;
}

.form-logo {
  margin-bottom: 14px;

  img {
    border-radius: var(--soj-radius-md);
    background: #0f172a;
    padding: 4px;
  }
}

.form-title {
  color: var(--soj-ink-primary);
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 6px 0;
  letter-spacing: -0.02em;
}

.form-subtitle {
  color: var(--soj-ink-secondary);
  font-size: 14px;
  margin: 0;
  font-weight: 400;
}

.form-error-msg {
  margin-bottom: 16px;
}

.form-section {
  margin-bottom: 18px;
}

.form-input {
  border-radius: var(--soj-radius-sm);
  border: 1px solid var(--soj-border);
  background-color: var(--soj-bg-subtle);
  transition: border-color 0.15s ease;

  &:hover,
  &:focus-within {
    border-color: var(--soj-accent);
  }

  :deep(.arco-input-search-button) {
    height: 38px !important;
    border-radius: 0 var(--soj-radius-sm) var(--soj-radius-sm) 0 !important;
    background: var(--soj-accent) !important;
    border-color: var(--soj-accent) !important;
    color: #fff !important;
    font-weight: 500 !important;

    &:hover {
      background: var(--soj-accent-hover) !important;
    }

    &:disabled {
      background: var(--soj-bg-subtle) !important;
      border-color: var(--soj-border) !important;
      color: var(--soj-ink-muted) !important;
    }
  }
}

.input-icon {
  color: var(--soj-ink-muted);
  font-size: 15px;
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.login-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.register-actions {
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
}

.action-link {
  color: var(--soj-accent);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;

  &:hover {
    color: var(--soj-accent-hover);
    text-decoration: underline;
  }
}

.submit-btn {
  background: var(--soj-accent);
  border: none;
  border-radius: var(--soj-radius-sm);
  font-weight: 600;
  height: 42px;
  color: #fff;

  &:hover {
    background: var(--soj-accent-hover);
  }
}

.register-btn {
  border-radius: var(--soj-radius-sm);
  font-weight: 500;
  height: 42px;
  border: 1px solid var(--soj-border-strong);
  background: transparent;
  color: var(--soj-ink-primary);

  &:hover {
    border-color: var(--soj-accent);
    color: var(--soj-accent);
    background: var(--soj-accent-soft);
  }
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--soj-ink-primary);
}

.modal-icon {
  color: var(--soj-accent);
  font-size: 18px;
}

.modal-content {
  padding: 8px 0;
}

.modal-actions {
  margin-top: 20px;
}

// 动画效果
@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .form-card {
    padding: 32px 24px;
    margin: 0 16px;
  }
  
  .form-title {
    font-size: 24px;
  }
  
  .form-subtitle {
    font-size: 14px;
  }
  
  .login-actions {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
  
  .action-link {
    font-size: 14px;
  }
}
</style>

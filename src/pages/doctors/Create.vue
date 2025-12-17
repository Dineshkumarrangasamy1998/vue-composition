<template>
  <div>
    <div class="mt-1">
      <form @submit.prevent="submitForm">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div class="space-y-1 text-sm">
            <label for="doctorName" class="block text-gray-600 required"
              >Doctor Name</label
            >
            <input
              type="text"
              id="doctorName"
              v-model="doctorName"
              @input="onInput('doctorName')"
              @blur="onInput('doctorName')"
              placeholder="Dr. Dinesh Kumar"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.doctorName && errors.doctorName"
              class="text-xs text-red-600"
            >
              {{ errors.doctorName }}
            </p>
          </div>

          <div class="space-y-1 text-sm">
            <label for="doctorSpecialist" class="block text-gray-600 required"
              >Specialist</label
            >
            <input
              type="text"
              id="doctorSpecialist"
              v-model="doctorSpecialist"
              @input="onInput('doctorSpecialist')"
              @blur="onInput('doctorSpecialist')"
              placeholder="Cardiologist"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.doctorSpecialist && errors.doctorSpecialist"
              class="text-xs text-red-600"
            >
              {{ errors.doctorSpecialist }}
            </p>
          </div>

          <div class="space-y-1 text-sm">
            <label
              for="refCode"
              class="block text-gray-600"
              :class="{ required: !isEditMode }"
              >Referral Code</label
            >
            <input
              type="text"
              id="refCode"
              v-model="refCode"
              @input="onInput('refCode')"
              @blur="onInput('refCode')"
              placeholder="DOC-REF-2025"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              :disabled="isEditMode"
            />
            <p
              v-if="touched.refCode && errors.refCode"
              class="text-xs text-red-600"
            >
              {{ errors.refCode }}
            </p>
          </div>

          <div class="space-y-1 text-sm">
            <label for="doctorExperience" class="block text-gray-600 required"
              >Experience (years)</label
            >
            <input
              type="number"
              id="doctorExperience"
              v-model.number="doctorExperience"
              @input="onInput('doctorExperience')"
              @blur="onInput('doctorExperience')"
              min="0"
              max="60"
              placeholder="10"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.doctorExperience && errors.doctorExperience"
              class="text-xs text-red-600"
            >
              {{ errors.doctorExperience }}
            </p>
          </div>

          <div class="space-y-1 text-sm">
            <label for="doctorContact" class="block text-gray-600 required"
              >Contact Number</label
            >
            <input
              type="tel"
              id="doctorContact"
              v-model="doctorContact"
              @input="onInput('doctorContact')"
              @blur="onInput('doctorContact')"
              placeholder="e.g., +1 555 123 4567"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.doctorContact && errors.doctorContact"
              class="text-xs text-red-600"
            >
              {{ errors.doctorContact }}
            </p>
          </div>

          <div class="space-y-1 text-sm">
            <label for="doctorEmail" class="block text-gray-600 required"
              >Email</label
            >
            <input
              type="email"
              id="doctorEmail"
              v-model="doctorEmail"
              @input="onInput('doctorEmail')"
              @blur="onInput('doctorEmail')"
              placeholder="dineshkumar@gmail.com"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.doctorEmail && errors.doctorEmail"
              class="text-xs text-red-600"
            >
              {{ errors.doctorEmail }}
            </p>
          </div>
        </div>

        <div class="flex justify-end items-center gap-1 mt-2">
          <button
            type="button"
            class="mr-4 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            @click="emit('cancel-form')"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="!formValid"
            :class="[
              'px-4 py-2 rounded-md text-white',
              formValid
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-blue-300 cursor-not-allowed',
            ]"
          >
            {{ isEditMode ? "Update" : "Submit" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, onUnmounted, reactive, ref, watch } from "vue";
import {
  addDoctor,
  updateDoctor,
  type StoredDoctor,
} from "../../services/doctorServices";
import { useToast } from "../../utils/toast";
import { DOCTOR_REF_CODE } from "../../utils/constants";
import {
  isRequiredText,
  hasMinLength,
  isValidEmail,
  isTenDigitPhone,
} from "../../utils/validationRules";

type Field =
  | "doctorName"
  | "doctorSpecialist"
  | "doctorExperience"
  | "doctorContact"
  | "doctorEmail"
  | "refCode";

const props = defineProps<{
  userData?: StoredDoctor;
}>();

const emit = defineEmits<{
  (event: "doctor-added"): void;
  (event: "cancel-form"): void;
  (event: "doctor-updated"): void;
}>();

const { toastSuccess } = useToast();

const doctorName = ref("");
const doctorSpecialist = ref("");
const doctorExperience = ref<number | null>(null);
const doctorContact = ref("");
const doctorEmail = ref("");
const refCode = ref("");
const REF_CODE = DOCTOR_REF_CODE;

const emptyErrors = (): Record<Field, string> => ({
  doctorName: "",
  doctorSpecialist: "",
  doctorExperience: "",
  doctorContact: "",
  doctorEmail: "",
  refCode: "",
});

const errors = reactive<Record<Field, string>>(emptyErrors());
const touched = reactive<Record<Field, boolean>>({
  doctorName: false,
  doctorSpecialist: false,
  doctorExperience: false,
  doctorContact: false,
  doctorEmail: false,
  refCode: false,
});

const isEditMode = computed(() => !!props.userData);
const formValid = computed(() => checkValid());

const baseValidation = (): Record<Field, string> => {
  const errs = emptyErrors();

  if (!isRequiredText(doctorName.value)) errs.doctorName = "Name required";
  else if (!hasMinLength(doctorName.value, 2))
    errs.doctorName = "Min 2 characters";

  if (!isRequiredText(doctorSpecialist.value))
    errs.doctorSpecialist = "Specialist required";

  if (doctorExperience.value === null || isNaN(doctorExperience.value))
    errs.doctorExperience = "Experience required";
  else if (doctorExperience.value < 0)
    errs.doctorExperience = "Cannot be negative";
  else if (doctorExperience.value > 60)
    errs.doctorExperience = "Unrealistic value";

  if (!isRequiredText(doctorContact.value))
    errs.doctorContact = "Contact required";
  else if (!isTenDigitPhone(doctorContact.value))
    errs.doctorContact = "Must be 10 digits";

  if (!isRequiredText(doctorEmail.value))
    errs.doctorEmail = "Email required";
  else if (!isValidEmail(doctorEmail.value))
    errs.doctorEmail = "Invalid email";

  if (!isEditMode.value) {
    if (!refCode.value.trim()) errs.refCode = "Referral code required";
    else if (refCode.value.trim() !== REF_CODE)
      errs.refCode = "Invalid referral code";
  }

  return errs;
};

const applyErrors = (next: Record<Field, string>) => {
  (Object.keys(next) as Field[]).forEach((key) => {
    errors[key] = next[key];
  });
};

const checkValid = () => {
  const errs = baseValidation();
  return Object.values(errs).every((v) => v === "");
};

const validateAll = () => {
  applyErrors(baseValidation());
};

const validateField = (field: Field) => {
  const errs = baseValidation();
  errors[field] = errs[field] || "";
};

const onInput = (field: Field) => {
  touched[field] = true;
  validateField(field);
};

const resetForm = () => {
  doctorName.value = "";
  doctorSpecialist.value = "";
  doctorExperience.value = null;
  doctorContact.value = "";
  doctorEmail.value = "";
  refCode.value = "";
  applyErrors(emptyErrors());
  (Object.keys(touched) as Field[]).forEach((key) => {
    touched[key] = false;
  });
};

watch(
  () => props.userData,
  (val) => {
    if (val) {
      doctorName.value = val.doctorName || "";
      doctorSpecialist.value = val.doctorSpecialist || "";
      doctorExperience.value =
        typeof val.doctorExperience === "number"
          ? val.doctorExperience
          : parseInt(String(val.doctorExperience || "0"), 10) || 0;
      doctorContact.value = val.doctorContact || "";
      doctorEmail.value = val.doctorEmail || "";
      refCode.value = REF_CODE;
      applyErrors(emptyErrors());
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

const submitForm = () => {
  (Object.keys(touched) as Field[]).forEach((key) => {
    touched[key] = true;
  });
  validateAll();
  if (!checkValid()) return;

  const payload = {
    doctorName: doctorName.value.trim(),
    doctorSpecialist: doctorSpecialist.value.trim(),
    doctorExperience: doctorExperience.value as number,
    doctorContact: doctorContact.value.trim(),
    doctorEmail: doctorEmail.value.trim(),
  };

  if (isEditMode.value && props.userData) {
    updateDoctor(props.userData.id, payload);
    toastSuccess("Doctor updated successfully");
    emit("doctor-updated");
    resetForm();
  } else {
    addDoctor(payload);
    toastSuccess("Doctor added successfully");
    resetForm();
    emit("doctor-added");
  }
};

onUnmounted(() => {
  resetForm();
});
</script>

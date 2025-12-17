<template>
  <div>
    <div class="mt-1">
      <form @submit.prevent="submitForm">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div class="space-y-1 text-sm">
            <label for="patientName" class="block text-gray-600 required"
              >Patient Name</label
            >
            <input
              type="text"
              id="patientName"
              v-model="patientName"
              @input="onInput('patientName')"
              @blur="onInput('patientName')"
              placeholder="Dinesh Kumar"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.patientName && errors.patientName"
              class="text-xs text-red-600"
            >
              {{ errors.patientName }}
            </p>
          </div>
          <div class="space-y-1 text-sm">
            <label for="dateofbirth" class="block text-gray-600 required"
              >Date of Birth</label
            >
            <input
              type="date"
              id="dateofbirth"
              v-model="patientDateOfBirth"
              @input="onInput('patientDateOfBirth')"
              @blur="onInput('patientDateOfBirth')"
              :max="new Date().toISOString().split('T')[0]"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.patientDateOfBirth && errors.patientDateOfBirth"
              class="text-xs text-red-600"
            >
              {{ errors.patientDateOfBirth }}
            </p>
          </div>
          <div class="space-y-1 text-sm">
            <label for="gender" class="block text-gray-600 required"
              >Gender</label
            >
            <select
              id="gender"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              v-model="patientGender"
              @change="onInput('patientGender')"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <p
              v-if="touched.patientGender && errors.patientGender"
              class="text-xs text-red-600"
            >
              {{ errors.patientGender }}
            </p>
          </div>
          <div class="space-y-1 text-sm">
            <label for="contact" class="block text-gray-600 required"
              >Contact Number</label
            >
            <input
              type="tel"
              id="contact"
              v-model="patientContact"
              @input="onInput('patientContact')"
              @blur="onInput('patientContact')"
              placeholder="e.g., +1 555 123 4567"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.patientContact && errors.patientContact"
              class="text-xs text-red-600"
            >
              {{ errors.patientContact }}
            </p>
          </div>
          <div class="space-y-1 text-sm">
            <label for="alternateContact" class="block text-gray-600"
              >Alternate Contact</label
            >
            <input
              type="tel"
              id="alternateContact"
              v-model="patientAlternateContact"
              @input="onInput('patientAlternateContact')"
              @blur="onInput('patientAlternateContact')"
              placeholder="Optional alternate number"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
            <p
              v-if="
                touched.patientAlternateContact &&
                errors.patientAlternateContact
              "
              class="text-xs text-red-600"
            >
              {{ errors.patientAlternateContact }}
            </p>
          </div>
          <div class="space-y-1 text-sm">
            <label for="email" class="block text-gray-600 required"
              >Email</label
            >
            <input
              type="email"
              id="email"
              v-model="patientEmail"
              @input="onInput('patientEmail')"
              @blur="onInput('patientEmail')"
              placeholder="dinesh@gmail.com"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
            <p
              v-if="touched.patientEmail && errors.patientEmail"
              class="text-xs text-red-600"
            >
              {{ errors.patientEmail }}
            </p>
          </div>
          <div class="space-y-1 text-sm col-span-2">
            <label for="address" class="block text-gray-600 required"
              >Address</label
            >
            <textarea
              id="address"
              v-model="patientAddress"
              @input="onInput('patientAddress')"
              @blur="onInput('patientAddress')"
              placeholder="Street, City, State"
              class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500 input"
              required
            ></textarea>
            <p
              v-if="touched.patientAddress && errors.patientAddress"
              class="text-xs text-red-600"
            >
              {{ errors.patientAddress }}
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
  addPatient,
  updatePatient,
  type StoredPatient,
} from "../../services/patientServices";
import { useToast } from "../../utils/toast";
import {
  isRequiredText,
  hasMinLength,
  isTenDigitPhone,
  isValidEmail,
  isNotFutureDate,
} from "../../utils/validationRules";

type Field =
  | "patientName"
  | "patientGender"
  | "patientAddress"
  | "patientContact"
  | "patientEmail"
  | "patientAlternateContact"
  | "patientDateOfBirth";

const props = defineProps<{
  userData?: StoredPatient;
}>();

const emit = defineEmits<{
  (event: "patient-added"): void;
  (event: "cancel-form"): void;
  (event: "patient-updated"): void;
}>();

const { toastSuccess } = useToast();

const patientName = ref("");
const patientGender = ref("");
const patientAddress = ref("");
const patientContact = ref("");
const patientEmail = ref("");
const patientAlternateContact = ref("");
const patientDateOfBirth = ref("");

const createEmptyState = () =>
  ({
    patientName: "",
    patientGender: "",
    patientAddress: "",
    patientContact: "",
    patientEmail: "",
    patientAlternateContact: "",
    patientDateOfBirth: "",
  }) as Record<Field, string>;

const errors = reactive<Record<Field, string>>(createEmptyState());
const touched = reactive<Record<Field, boolean>>({
  patientName: false,
  patientGender: false,
  patientAddress: false,
  patientContact: false,
  patientEmail: false,
  patientAlternateContact: false,
  patientDateOfBirth: false,
});

const isEditMode = computed(() => !!props.userData);
const formValid = computed(() => checkValid());

const baseValidation = (): Record<Field, string> => {
  const errs = createEmptyState();

  if (!isRequiredText(patientName.value)) errs.patientName = "Name required";
  else if (!hasMinLength(patientName.value, 2))
    errs.patientName = "Min 2 characters";

  if (!isRequiredText(patientDateOfBirth.value))
    errs.patientDateOfBirth = "DOB required";
  else if (!isNotFutureDate(patientDateOfBirth.value))
    errs.patientDateOfBirth = "Future date invalid";

  if (!isRequiredText(patientGender.value))
    errs.patientGender = "Gender required";

  if (!isRequiredText(patientContact.value))
    errs.patientContact = "Contact required";
  else if (!isTenDigitPhone(patientContact.value))
    errs.patientContact = "Must be 10 digits";

  if (
    isRequiredText(patientAlternateContact.value) &&
    !isTenDigitPhone(patientAlternateContact.value)
  ) {
    errs.patientAlternateContact = "Must be 10 digits";
  }

  if (!isRequiredText(patientEmail.value))
    errs.patientEmail = "Email required";
  else if (!isValidEmail(patientEmail.value))
    errs.patientEmail = "Invalid email";

  if (!isRequiredText(patientAddress.value))
    errs.patientAddress = "Address required";

  return errs;
};

function applyErrors(next: Record<Field, string>) {
  (Object.keys(next) as Field[]).forEach((key) => {
    errors[key] = next[key];
  });
}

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
  patientName.value = "";
  patientGender.value = "";
  patientAddress.value = "";
  patientContact.value = "";
  patientEmail.value = "";
  patientAlternateContact.value = "";
  patientDateOfBirth.value = "";
  applyErrors(createEmptyState());
  (Object.keys(touched) as Field[]).forEach((key) => {
    touched[key] = false;
  });
};

watch(
  () => props.userData,
  (val) => {
    if (val) {
      patientName.value = val.patientName || "";
      patientGender.value = val.patientGender || "";
      patientAddress.value = val.patientAddress || "";
      patientContact.value = val.patientContact || "";
      patientAlternateContact.value = (val as any).patientAlternateContact || "";
      patientEmail.value = val.patientEmail || "";
      patientDateOfBirth.value = (val as any).patientDateOfBirth || "";
      applyErrors(createEmptyState());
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
    patientName: patientName.value.trim(),
    patientGender: patientGender.value,
    patientAddress: patientAddress.value.trim(),
    patientContact: patientContact.value.trim(),
    patientAlternateContact: patientAlternateContact.value.trim(),
    patientEmail: patientEmail.value.trim(),
    patientDateOfBirth: patientDateOfBirth.value,
  };

  if (isEditMode.value && props.userData) {
    updatePatient(props.userData.id, payload);
    toastSuccess("Patient updated successfully");
    emit("patient-updated");
    resetForm();
  } else {
    addPatient(payload);
    toastSuccess("Patient added successfully");
    resetForm();
    emit("patient-added");
  }
};

onUnmounted(() => {
  resetForm();
});
</script>

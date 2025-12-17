<template>
	<div>
		<form @submit.prevent="submitForm">
			<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
				<div class="space-y-1 text-sm">
					<label for="patientId" class="block text-gray-600 required">Patient</label>
					<select id="patientId" v-model="patientId" @change="onInput('patientId')" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500" required>
						<option value="" disabled>Select patient</option>
						<option v-for="p in patients" :key="p.id" :value="p.id">{{ p.patientName }}</option>
					</select>
					<p v-if="touched.patientId && errors.patientId" class="text-xs text-red-600">{{ errors.patientId }}</p>
				</div>

				<div class="space-y-1 text-sm">
					<label for="doctorId" class="block text-gray-600 required">Doctor</label>
					<select id="doctorId" v-model="doctorId" @change="onInput('doctorId')" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500" required>
						<option value="" disabled>Select doctor</option>
						<option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.doctorName }} — {{ d.doctorSpecialist }}</option>
					</select>
					<p v-if="touched.doctorId && errors.doctorId" class="text-xs text-red-600">{{ errors.doctorId }}</p>
				</div>

				<div class="space-y-1 text-sm">
					<label for="date" class="block text-gray-600 required">Date</label>
					<input type="date" id="date" v-model="appointmentDate" @input="onInput('appointmentDate')" @blur="onInput('appointmentDate')" :min="today" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500" required />
					<p v-if="touched.appointmentDate && errors.appointmentDate" class="text-xs text-red-600">{{ errors.appointmentDate }}</p>
				</div>

				<div class="space-y-1 text-sm">
					<label for="time" class="block text-gray-600 required">Time</label>
					<input type="time" id="time" v-model="appointmentTime" @input="onInput('appointmentTime')" @blur="onInput('appointmentTime')" placeholder="09:30" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500" required />
					<p v-if="touched.appointmentTime && errors.appointmentTime" class="text-xs text-red-600">{{ errors.appointmentTime }}</p>
				</div>

				<div class="space-y-1 text-sm">
					<label for="status" class="block text-gray-600">Status</label>
					<select v-if="canChangeStatus" id="status" v-model="status" @change="onInput('status')" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500">
						<option value="Scheduled">Scheduled</option>
						<option value="Completed">Completed</option>
						<option value="Cancelled">Cancelled</option>
					</select>
					<p v-else class="px-3 py-2 rounded border bg-gray-50 text-gray-600">{{ status }}</p>
				</div>

				<div class="space-y-1 text-sm">
					<label for="reason" class="block text-gray-600">Reason</label>
					<input id="reason" type="text" v-model="reason" @input="onInput('reason')" @blur="onInput('reason')" placeholder="e.g., Follow-up, Consultation" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500" />
				</div>

				<div class="space-y-1 text-sm md:col-span-2">
					<label for="notes" class="block text-gray-600">Notes</label>
					<textarea id="notes" v-model="notes" @input="onInput('notes')" @blur="onInput('notes')" class="w-full px-4 py-3 rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500 input" rows="3" placeholder="Additional details"></textarea>
				</div>
			</div>

			<div class="flex justify-end items-center gap-1 mt-2">
				<button type="button" class="mr-4 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400" @click="emit('cancel-form')">Cancel</button>
				<button type="submit" :disabled="!formValid" :class="['px-4 py-2 rounded-md text-white', formValid ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-300 cursor-not-allowed']">{{ isEditMode ? 'Update' : 'Submit' }}</button>
			</div>
		</form>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import {
  getPatients,
  type StoredPatient,
} from "../../services/patientServices";
import {
  getDoctors,
  type StoredDoctor,
} from "../../services/doctorServices";
import {
  addAppointment,
  updateAppointment,
  type StoredAppointment,
} from "../../services/appointmentServices";
import { isAdmin } from "../../services/userServices";
import type { AppointmentStatus } from "../../types/appointments.type";
import { useToast } from "../../utils/toast";

type ErrorField = "patientId" | "doctorId" | "appointmentDate" | "appointmentTime";
type TouchedField =
  | ErrorField
  | "status"
  | "reason"
  | "notes";

const props = defineProps<{
  userData?: StoredAppointment;
}>();

const emit = defineEmits<{
  (event: "appointment-added"): void;
  (event: "cancel-form"): void;
  (event: "appointment-updated"): void;
}>();

const { toastSuccess } = useToast();

const patients = ref<StoredPatient[]>([]);
const doctors = ref<StoredDoctor[]>([]);
const patientId = ref("");
const doctorId = ref("");
const appointmentDate = ref("");
const appointmentTime = ref("");
const status = ref<AppointmentStatus>("Scheduled");
const reason = ref("");
const notes = ref("");

const emptyErrors = (): Record<ErrorField, string> => ({
  patientId: "",
  doctorId: "",
  appointmentDate: "",
  appointmentTime: "",
});

const errors = reactive<Record<ErrorField, string>>(emptyErrors());
const touched = reactive<Record<TouchedField, boolean>>({
  patientId: false,
  doctorId: false,
  appointmentDate: false,
  appointmentTime: false,
  status: false,
  reason: false,
  notes: false,
});

const formValid = computed(() => checkValid());
const isEditMode = computed(() => !!props.userData);
const today = computed(() => new Date().toISOString().substring(0, 10));
const canChangeStatus = computed(() => isAdmin());

const refreshPeople = () => {
  patients.value = getPatients();
  doctors.value = getDoctors();
};

const baseValidation = (): Record<ErrorField, string> => {
  const errs = emptyErrors();
  if (!patientId.value) errs.patientId = "Patient required";
  if (!doctorId.value) errs.doctorId = "Doctor required";
  if (!appointmentDate.value) errs.appointmentDate = "Date required";
  else if (appointmentDate.value < today.value)
    errs.appointmentDate = "Cannot be in the past";
  if (!appointmentTime.value) errs.appointmentTime = "Time required";
  return errs;
};

const applyErrors = (next: Record<ErrorField, string>) => {
  (Object.keys(next) as ErrorField[]).forEach((key) => {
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

const validateField = (field: ErrorField) => {
  const errs = baseValidation();
  errors[field] = errs[field] || "";
};

const onInput = (field: TouchedField) => {
  touched[field] = true;
  if (field in errors) {
    validateField(field as ErrorField);
  }
};

const resetForm = () => {
  patientId.value = "";
  doctorId.value = "";
  appointmentDate.value = "";
  appointmentTime.value = "";
  status.value = "Scheduled";
  reason.value = "";
  notes.value = "";
  applyErrors(emptyErrors());
  (Object.keys(touched) as TouchedField[]).forEach((key) => {
    touched[key] = false;
  });
};

watch(
  () => props.userData,
  (val) => {
    if (val) {
      patientId.value = val.patientId || "";
      doctorId.value = val.doctorId || "";
      appointmentDate.value = val.appointmentDate || "";
      appointmentTime.value = val.appointmentTime || "";
      status.value = (val.status || "Scheduled") as AppointmentStatus;
      reason.value = val.reason || "";
      notes.value = val.notes || "";
      applyErrors(emptyErrors());
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

const submitForm = () => {
  (Object.keys(touched) as TouchedField[]).forEach((key) => {
    touched[key] = true;
  });
  validateAll();
  if (!checkValid()) return;

  const payload = {
    patientId: patientId.value,
    doctorId: doctorId.value,
    appointmentDate: appointmentDate.value,
    appointmentTime: appointmentTime.value,
    status: (canChangeStatus.value ? status.value : "Scheduled") as AppointmentStatus,
    reason: reason.value?.trim() || undefined,
    notes: notes.value.trim(),
  };

  if (isEditMode.value && props.userData) {
    updateAppointment(props.userData.id, payload);
    toastSuccess("Appointment updated successfully");
    emit("appointment-updated");
    resetForm();
  } else {
    addAppointment(payload);
    toastSuccess("Appointment added successfully");
    resetForm();
    emit("appointment-added");
  }
};

onMounted(() => {
  refreshPeople();
});

onUnmounted(() => {
  resetForm();
});
</script>

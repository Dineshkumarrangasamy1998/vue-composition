<template>
  <div class="flex justify-between items-center flex-wrap">
    <div>
      <h1 class="text-3xl font-bold">Patient List</h1>
    </div>
    <div class="justify-end flex mb-4 items-end gap-4">
      <div>
        <span>search value: </span>
        <input type="text" class="input" v-model="searchValue" />
      </div>
      <button
        type="button"
        class="inline-flex items-center rounded bg-blue-600 h-fit px-4 py-2 text-white text-sm hover:bg-blue-700 focus:outline-none focus:ring"
        @click="isDialogOpen = true"
      >
        Add new
      </button>
    </div>
  </div>
  <EasyDataTable
    v-if="patientsList && patientsList.length"
    :headers="headers"
    :items="filteredPatients"
    alternating
    :rows-per-page="5"
  >
    <template #item-actions="item">
      <button
        v-if="canModify(item.createdBy)"
        class="action-btn"
        @click="editPatient(item)"
        aria-label="Edit"
      >
        <EditIcon class="w-4 h-4" />
      </button>
      <button
        v-if="canModify(item.createdBy)"
        class="action-btn danger"
        @click="deletePatient(item)"
        aria-label="Delete"
      >
        <TrashIcon class="w-4 h-4" />
      </button>
    </template>
  </EasyDataTable>
  <div class="" v-else>
    <NoData
      message="No patients found"
      description="Try adjusting your filters."
    />
  </div>
  <CommonDialog
    v-model="isDialogOpen"
    title="Patient Details"
    :close-on-esc="true"
    :close-on-backdrop="true"
  >
    <CreatePatient
      :user-data="selectedPatient"
      @cancel-form="closeDialog()"
      @patient-added="closeDialog()"
      @patient-updated="onPatientUpdated"
    />
  </CommonDialog>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import CommonDialog from "../../components/CommonDialog.vue";
import NoData from "../../components/NoData.vue";
import {
  deletePatient as deletePatientService,
  getPatients,
  type StoredPatient,
} from "../../services/patientServices";
import { canModify as canModifyUser } from "../../services/userServices";
import CreatePatient from "./CreatePatient.vue";
import { EditIcon, TrashIcon } from "../../utils/icons";
import { patientHeader } from "../../utils/data";

const patientsList = ref<StoredPatient[]>([]);
const searchValue = ref("");
const isDialogOpen = ref(false);
const selectedPatient = ref<StoredPatient | undefined>(undefined);
const headers = patientHeader;

const filteredPatients = computed(() => {
  const q = searchValue.value.trim().toLowerCase();
  if (!q) return patientsList.value;
  return patientsList.value.filter((p) =>
    [
      p.patientName,
      p.patientEmail,
      p.patientContact,
      p.patientDateOfBirth,
      p.patientGender,
    ].some((val) => (val || "").toLowerCase().includes(q))
  );
});

const getPatientsDetails = () => {
  patientsList.value = getPatients();
};

const closeDialog = () => {
  isDialogOpen.value = false;
  selectedPatient.value = undefined;
  getPatientsDetails();
};

const editPatient = (patient: StoredPatient) => {
  selectedPatient.value = patient;
  isDialogOpen.value = true;
};

const deletePatient = (patient: StoredPatient) => {
  if (!canModifyUser(patient.createdBy)) return;
  if (confirm("Delete this patient?")) {
    deletePatientService(patient.id);
    selectedPatient.value = undefined;
    getPatientsDetails();
  }
};

const canModify = (createdBy?: string) => canModifyUser(createdBy);

const onPatientUpdated = () => {
  selectedPatient.value = undefined;
  getPatientsDetails();
  closeDialog();
};

onMounted(getPatientsDetails);
</script>
<style scoped>
/* Action buttons */
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 4px;
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  cursor: pointer;
  margin-right: 6px;
}
.action-btn:hover {
  background: #e8e8e8;
}
.action-btn.danger {
  background: #ffecec;
  border-color: #f5b5b5;
}
.action-btn.danger:hover {
  background: #ffd5d6;
}
.action-btn svg {
  width: 16px;
  height: 16px;
}
.action-btn.danger svg {
  color: #c20000;
}
</style>

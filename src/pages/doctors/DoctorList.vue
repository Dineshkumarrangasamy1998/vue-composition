<template>
  <div class="flex justify-between items-center flex-wrap">
    <div>
      <h1 class="text-3xl font-bold">Doctor List</h1>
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
    v-if="doctorsList && doctorsList.length"
    :headers="headers"
    :items="filteredDoctors"
    alternating
    :rows-per-page="5"
  >
    <template #item-actions="item">
      <button
        v-if="canModify(item.createdBy)"
        class="action-btn"
        @click="editDoctor(item)"
        aria-label="Edit"
      >
        <EditIcon class="w-4 h-4" />
      </button>
      <button
        v-if="canModify(item.createdBy)"
        class="action-btn danger"
        @click="deleteDoctor(item)"
        aria-label="Delete"
      >
        <TrashIcon class="w-4 h-4" />
      </button>
    </template>
  </EasyDataTable>
  <div v-else>
    <NoData
      message="No doctors found"
      description="Try adjusting your filters."
    />
  </div>
  <CommonDialog
    v-model="isDialogOpen"
    title="Doctor Details"
    :close-on-esc="true"
    :close-on-backdrop="true"
  >
    <CreateDoctor
      :user-data="selectedDoctor"
      @cancel-form="closeDialog()"
      @doctor-added="closeDialog()"
      @doctor-updated="onDoctorUpdated"
    />
  </CommonDialog>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import CommonDialog from "../../components/CommonDialog.vue";
import NoData from "../../components/NoData.vue";
import {
  deleteDoctor as deleteDoctorService,
  getDoctors,
  type StoredDoctor,
} from "../../services/doctorServices";
import { canModify as canModifyUser } from "../../services/userServices";
import CreateDoctor from "./Create.vue";
import { EditIcon, TrashIcon } from "../../utils/icons";
import { doctorHeader } from "../../utils/data";

const doctorsList = ref<StoredDoctor[]>([]);
const searchValue = ref("");
const isDialogOpen = ref(false);
const selectedDoctor = ref<StoredDoctor | undefined>(undefined);
const headers = doctorHeader;

const filteredDoctors = computed(() => {
  const q = searchValue.value.trim().toLowerCase();
  if (!q) return doctorsList.value;
  return doctorsList.value.filter((d) =>
    [
      d.doctorName,
      d.doctorSpecialist,
      String(d.doctorExperience ?? ""),
      d.doctorContact,
      d.doctorEmail,
    ].some((val) => (val || "").toLowerCase().includes(q))
  );
});

const getDoctorsDetails = () => {
  doctorsList.value = getDoctors();
};

const closeDialog = () => {
  isDialogOpen.value = false;
  selectedDoctor.value = undefined;
  getDoctorsDetails();
};

const editDoctor = (doctor: StoredDoctor) => {
  selectedDoctor.value = doctor;
  isDialogOpen.value = true;
};

const deleteDoctor = (doctor: StoredDoctor) => {
  if (!canModifyUser(doctor.createdBy)) return;
  if (confirm("Delete this doctor?")) {
    deleteDoctorService(doctor.id);
    selectedDoctor.value = undefined;
    getDoctorsDetails();
  }
};

const canModify = (createdBy?: string) => canModifyUser(createdBy);

const onDoctorUpdated = () => {
  selectedDoctor.value = undefined;
  getDoctorsDetails();
  closeDialog();
};

onMounted(getDoctorsDetails);
</script>
<style scoped>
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

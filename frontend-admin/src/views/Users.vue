<template>
  <div class="p-6 min-h-screen transition-colors duration-300" :class="isDark ? 'bg-gray-900' : 'bg-gray-50'">
    
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold" :class="isDark ? 'text-gray-100' : 'text-gray-900'">
        {{ t('employees') }} 
      </h1>
  
      </div>
    
    <div class="flex flex-wrap gap-4 items-center mb-8 p-4 rounded-xl shadow-md" :class="isDark ? 'bg-gray-800' : 'bg-white'">
      <button
        @click="openAddModal"
        class="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500"
      >
        ➕ {{ t('addEmployee') }}
      </button>

      <input
        v-model="searchQuery"
        :placeholder="t('searchName')"
        class="flex-1 min-w-[200px] px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
        :class="isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300 bg-white text-gray-900'"
        type="text"
      />

      <select
        v-model="selectedBranch"
        class="px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
        :class="isDark ? 'border-gray-600 bg-gray-700 text-gray-100' : 'border-gray-300 bg-white text-gray-900'"
      >
        <option value="">{{ t('allBranches') }}</option>
        <option v-for="branch in branches" :key="branch" :value="branch">{{ branch }}</option>
      </select>
    </div>

<div v-if="filteredUsers.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  <div
    v-for="user in filteredUsers"
    :key="user.id"
    class="rounded-xl shadow-lg p-5 flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
    :class="isDark ? 'bg-gray-800' : 'bg-white'"
  >
    <div class="flex items-start gap-4 mb-4 pb-4" :class="isDark ? 'border-b border-gray-700' : 'border-b border-gray-200'">
      <img 
        :src="user.photo || defaultPhoto" 
        class="w-16 h-16 rounded-full object-cover ring-2 ring-indigo-500 dark:ring-amber-500" 
        :alt="t('avatar')"
      />
      
      <div class="flex-1 min-w-0"> 
        <h3 class="text-lg font-bold truncate" :class="isDark ? 'text-gray-100' : 'text-gray-900'">
          {{ user.lastName }} {{ user.firstName }} {{ user.middleName }}
        </h3>
        <p class="text-sm" :class="isDark ? 'text-gray-400' : 'text-gray-500'">{{ user.position }}</p>
        <p class="text-sm text-indigo-600 dark:text-indigo-400 font-medium">{{ user.branch }}</p>
      </div>
    </div>

        <div class="text-sm space-y-1 flex-1" :class="isDark ? 'text-gray-300' : 'text-gray-700'">
          <p>📅 {{ t('birthDate') }}: {{ user.birthDate }}</p>
          <p>🏠 {{ t('address') }}: {{ user.address || t('notSpecified') }}</p>
          <p>🔑 {{ t('login') }}: <b class="font-bold">{{ user.login }}</b></p>
        </div>

        <div class="flex justify-end gap-3 pt-4 mt-4" :class="isDark ? 'border-t border-gray-700' : 'border-t border-gray-200'">
          <button
            @click="openEditModal(user)"
            :title="t('edit')"
            class="p-2 text-indigo-600 dark:text-indigo-400 rounded-full transition-colors"
            :class="isDark ? 'hover:bg-gray-700' : 'hover:bg-indigo-100'"
          >
            <span class="text-xl">✏️</span>
          </button>
          <button
            @click="deleteUser(user.id)"
            :title="t('delete')"
            class="p-2 text-red-600 dark:text-red-400 rounded-full transition-colors"
            :class="isDark ? 'hover:bg-gray-700' : 'hover:bg-red-100'"
          >
            <span class="text-xl">🗑️</span>
          </button>
        </div>
      </div>
    </div>
    <div v-else class="text-center p-8 rounded-xl shadow-md" :class="isDark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'">
      {{ t('noUsersFound') }}
    </div>

    <div v-if="showUserModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 transition-opacity duration-300">
      <div class="rounded-xl shadow-2xl w-full max-w-lg p-6 transform transition-transform duration-300 scale-100" :class="isDark ? 'bg-gray-800' : 'bg-white'">
        <h2 class="text-2xl font-bold mb-4" :class="isDark ? 'text-gray-100' : 'text-gray-900'">
          {{ editMode ? t('editEmployee') : t('addEmployeeTitle') }}
        </h2>

        <form @submit.prevent="saveUser" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input v-model="form.lastName" :placeholder="t('lastName') + ' *'" required class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
            <input v-model="form.firstName" :placeholder="t('firstName') + ' *'" required class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
            <input v-model="form.middleName" :placeholder="t('middleName')" class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
            <input v-model="form.birthDate" type="date" :placeholder="t('birthDate')" class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
          </div>
          
          <input v-model="form.address" :placeholder="t('address')" class="w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input v-model="form.position" :placeholder="t('position')" class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
            <input v-model="form.branch" :placeholder="t('branch')" class="col-span-1 w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>
          </div>
          
          <input v-model="form.photo" :placeholder="t('photoLink')" class="w-full px-4 py-2 border rounded-lg" :class="isDark ? 'dark-input' : 'light-input'"/>

          <div class="pt-4 space-y-4" :class="isDark ? 'border-t border-gray-700' : 'border-t border-gray-200'">
            <h3 class="text-xl font-semibold" :class="isDark ? 'text-gray-200' : 'text-gray-800'">{{ editMode ? t('credentialsEdit') : t('credentials') + ' *' }}</h3>
            
            <input 
              v-model="form.login" 
              :placeholder="t('login') + ' *'"
              :required="!editMode" 
              :disabled="editMode"
              :class="[isDark ? 'dark-input' : 'light-input', {'bg-gray-200 dark:bg-gray-700/50 cursor-not-allowed': editMode}]"
              class="w-full px-4 py-2 border rounded-lg"
            />
            
            <input 
              v-model="form.password" 
              type="password" 
              :placeholder="t('password') + ' *'"
              :required="!editMode && !form.id" 
              class="w-full px-4 py-2 border rounded-lg"
              :class="isDark ? 'dark-input' : 'light-input'"
            />
            <p v-if="editMode" class="text-xs text-red-500 dark:text-red-400">
                {{ t('passwordNote') }}
            </p>
          </div>

          <div class="flex justify-end gap-3 pt-2">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 font-semibold rounded-lg transition-colors"
              :class="isDark ? 'bg-gray-600 hover:bg-gray-700 text-gray-100' : 'bg-gray-300 hover:bg-gray-400 text-gray-800'"
            >
              {{ t('cancel') }}
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
            >
              💾 {{ editMode ? t('saveChanges') : t('addEmployee') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useAppStore } from "../store/useAppStore"; 


const store = useAppStore();
const isDark = computed(() => store.theme === 'dark'); 

const currentLang = ref(store.lang || 'ru'); // Используем текущий язык из store или 'ru' по умолчанию

const setLang = (lang) => {
    currentLang.value = lang;
    store.lang = lang;
};
const isLangActive = (lang) => currentLang.value === lang;


// Переводы для трех языков
const messages = {
    ru: {
        employees: 'Сотрудники',
        addEmployee: 'Добавить сотрудника',
        searchName: 'Поиск по имени...',
        allBranches: 'Все филиалы',
        avatar: 'Аватар',
        birthDate: 'Дата рождения',
        address: 'Адрес',
        login: 'Логин',
        notSpecified: 'Не указан',
        edit: 'Редактировать',
        delete: 'Удалить',
        noUsersFound: 'Нет сотрудников, соответствующих вашему запросу.',
        editEmployee: 'Редактировать сотрудника',
        addEmployeeTitle: 'Добавить сотрудника',
        lastName: 'Фамилия',
        firstName: 'Имя',
        middleName: 'Отчество',
        position: 'Должность',
        branch: 'Филиал',
        photoLink: 'Ссылка на фото (опционально)',
        credentialsEdit: 'Учетные данные (изменить)',
        credentials: 'Учетные данные',
        password: 'Пароль',
        passwordNote: 'Оставьте поле Пароль пустым, если не хотите его менять.',
        cancel: 'Отмена',
        saveChanges: 'Сохранить изменения',
        confirmDelete: 'Вы уверены, что хотите удалить этого сотрудника?',
    },
    en: {
        employees: 'Employees',
        addEmployee: 'Add Employee',
        searchName: 'Search by Name...',
        allBranches: 'All Branches',
        avatar: 'Avatar',
        birthDate: 'Birth Date',
        address: 'Address',
        login: 'Login',
        notSpecified: 'Not specified',
        edit: 'Edit',
        delete: 'Delete',
        noUsersFound: 'No employees found matching your query.',
        editEmployee: 'Edit Employee',
        addEmployeeTitle: 'Add Employee',
        lastName: 'Last Name',
        firstName: 'First Name',
        middleName: 'Middle Name',
        position: 'Position',
        branch: 'Branch',
        photoLink: 'Photo Link (optional)',
        credentialsEdit: 'Credentials (edit)',
        credentials: 'Credentials',
        password: 'Password',
        passwordNote: 'Leave Password field blank if you don\'t want to change it.',
        cancel: 'Cancel',
        saveChanges: 'Save Changes',
        confirmDelete: 'Are you sure you want to delete this employee?',
    },
    uz: {
        employees: 'Xodimlar',
        addEmployee: 'Xodim qo‘shish',
        searchName: 'Ism bo‘yicha qidirish...',
        allBranches: 'Barcha filiallar',
        avatar: 'A' + 'vatar', // Избегаем двойной буквы, так как это может быть интерпретировано как ошибка в некоторых редакторах
        birthDate: 'Tug‘ilgan sana',
        address: 'Manzil',
        login: 'Login',
        notSpecified: 'Ko‘rsatilmagan',
        edit: 'Tahrirlash',
        delete: 'O‘chirish',
        noUsersFound: 'So‘rovingizga mos keladigan xodimlar yo‘q.',
        editEmployee: 'Xodimni tahrirlash',
        addEmployeeTitle: 'Xodim qo‘shish',
        lastName: 'Familiya',
        firstName: 'Ism',
        middleName: 'Otasining ismi',
        position: 'Lavozim',
        branch: 'Filial',
        photoLink: 'Foto havola (ixtiyoriy)',
        credentialsEdit: 'Hisob ma\'lumotlari (tahrirlash)',
        credentials: 'Hisob ma\'lumotlari',
        password: 'Parol',
        passwordNote: 'Agar parolni o‘zgartirishni istamasangiz, Parol maydonini bo‘sh qoldiring.',
        cancel: 'Bekor qilish',
        saveChanges: 'O‘zgarishlarni saqlash',
        confirmDelete: 'Ushbu xodimni o‘chirishni xohlaysizmi?',
    },
};

// 💡 Обновленная функция перевода для использования currentLang
const t = (key) => {
    const lang = currentLang.value || 'ru';
    let translation = messages[lang]?.[key];
    
    // Fallback to Russian if translation is missing for the current language
    if (!translation) {
        translation = messages['ru']?.[key];
    }
    
    return translation || key;
};

const users = ref([]);
const searchQuery = ref("");
const selectedBranch = ref("");
// Обновляем список филиалов, если нужно, или оставляем как есть.
const branches = ref(["Центральный", "Южный", "Северный", "Западный"]); 

const showUserModal = ref(false); 
const editMode = ref(false);

const form = ref({
    id: null,
    firstName: "",
    lastName: "",
    middleName: "",
    birthDate: "",
    address: "",
    photo: "",
    position: "",
    branch: "",
    login: "",
    password: "",
});

const defaultPhoto = "https://cdn-icons-png.flaticon.com/512/1946/1946429.png";

const fetchUsers = async () => {
    try {
        const res = await axios.get("http://localhost:3000/users");
        users.value = res.data;
    } catch (error) {
        console.error("Error fetching users:", error);
    }
};

const saveUser = async () => {
    try {
        let payload = { ...form.value };

        if (editMode.value) {
            if (!payload.password) {
                delete payload.password;
            }
            await axios.put(`http://localhost:3000/users/${payload.id}`, payload);
        } else {
            payload.id = Date.now();
            await axios.post("http://localhost:3000/users", payload);
        }
        await fetchUsers();
        closeModal();
    } catch (error) {
        console.error("Error saving user:", error);
    }
};

const deleteUser = async (id) => {
    // 💡 Используем переведенную строку
    if (confirm(t('confirmDelete'))) { 
        try {
            await axios.delete(`http://localhost:3000/users/${id}`);
            await fetchUsers();
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    }
};

const openAddModal = () => {
    editMode.value = false;
    Object.assign(form.value, {
        id: null, firstName: "", lastName: "", middleName: "",
        birthDate: "", address: "", photo: "", position: "",
        branch: "", login: "", password: "",
    });
    showUserModal.value = true;
};

const openEditModal = (user) => {
    editMode.value = true;
    form.value = { ...user, password: "" }; 
    showUserModal.value = true;
};

const closeModal = () => {
    showUserModal.value = false;
};

const filteredUsers = computed(() =>
    users.value.filter((u) => {
        const fullName = `${u.firstName} ${u.lastName} ${u.middleName}`.toLowerCase();
        const matchesSearch = fullName.includes(searchQuery.value.toLowerCase());
        const matchesBranch = !selectedBranch.value || u.branch === selectedBranch.value;
        return matchesSearch && matchesBranch;
    })
);

onMounted(fetchUsers);
</script>

<style scoped>
/* Добавлены общие стили для инпутов, чтобы их не повторять */
.light-input {
    border-color: #d1d5db; /* gray-300 */
    background-color: #fff;
    color: #1f2937; /* gray-900 */
}
.dark-input {
    border-color: #4b5563; /* gray-600 */
    background-color: #374151; /* gray-700 */
    color: #f3f4f6; /* gray-100 */
}
/* Переход для инпутов, если нужно */
.w-full.px-4.py-2.border.rounded-lg {
    transition: all 0.2s ease;
}
</style>
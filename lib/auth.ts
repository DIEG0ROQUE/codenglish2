// Sistema de autenticación con localStorage
export interface User {
  id: string
  numeroControl: string
  name: string
  email: string
  carrera: string
  createdAt: string
}

interface StoredUser extends User {
  password: string
}

const USERS_KEY = "codenglish_users"
const CURRENT_USER_KEY = "codenglish_current_user"

// Obtener todos los usuarios registrados
function getUsers(): StoredUser[] {
  if (typeof window === "undefined") return []
  const users = localStorage.getItem(USERS_KEY)
  return users ? JSON.parse(users) : []
}

// Guardar usuarios
function saveUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// Registrar nuevo usuario
export function registerUser(
  numeroControl: string,
  name: string,
  email: string,
  carrera: string,
  password: string
): { success: boolean; message: string; user?: User } {
  const users = getUsers()

  // Verificar si ya existe
  if (users.find((u) => u.numeroControl === numeroControl)) {
    return { success: false, message: "Este número de control ya está registrado" }
  }

  if (users.find((u) => u.email === email)) {
    return { success: false, message: "Este correo electrónico ya está registrado" }
  }

  // Validar número de control (formato típico: 8 dígitos)
  if (!/^\d{8,10}$/.test(numeroControl)) {
    return { success: false, message: "El número de control debe tener entre 8 y 10 dígitos" }
  }

  // Crear nuevo usuario
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    numeroControl,
    name,
    email,
    carrera,
    password, // En producción real, esto debería estar hasheado
    createdAt: new Date().toISOString(),
  }

  users.push(newUser)
  saveUsers(users)

  // Retornar usuario sin contraseña
  const { password: _, ...userWithoutPassword } = newUser
  return { success: true, message: "Usuario registrado exitosamente", user: userWithoutPassword }
}

// Iniciar sesión
export function loginUser(
  numeroControl: string,
  password: string
): { success: boolean; message: string; user?: User } {
  const users = getUsers()

  const user = users.find((u) => u.numeroControl === numeroControl)

  if (!user) {
    return { success: false, message: "Número de control no encontrado" }
  }

  if (user.password !== password) {
    return { success: false, message: "Contraseña incorrecta" }
  }

  // Guardar usuario actual
  const { password: _, ...userWithoutPassword } = user
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword))

  return { success: true, message: "Inicio de sesión exitoso", user: userWithoutPassword }
}

// Obtener usuario actual
export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem(CURRENT_USER_KEY)
  return user ? JSON.parse(user) : null
}

// Cerrar sesión
export function logoutUser(): void {
  localStorage.removeItem(CURRENT_USER_KEY)
}

// Verificar si está autenticado
export function isAuthenticated(): boolean {
  return getCurrentUser() !== null
}

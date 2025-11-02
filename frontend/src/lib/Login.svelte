<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import { fade } from 'svelte/transition';

  const dispatch = createEventDispatcher();
  let email = '';
  let password = '';
  let error: string | null = null;
  let isLoading: boolean = false;

  interface UserPayload {
    id: string;
    rol: string;
  }

  async function handleLogin(): Promise<void> {
    if (!email || !password) {
      error = 'Por favor, completa todos los campos';
      return;
    }
    isLoading = true;
    error = null;
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, contrasena: password })
      });
      const data: { token: string; message?: string } = await response.json();
      if (!response.ok) throw new Error(data.message || 'Error al iniciar sesión');
      localStorage.setItem('token', data.token);
      const payload: { usuario: UserPayload } = JSON.parse(atob(data.token.split('.')[1]));
      dispatch('loginSuccess', { user: payload.usuario });
    } catch (err: any) {
      error = err.message;
    } finally {
      isLoading = false;
    }
  }

  function handleGuest(): void {
    dispatch('loginSuccess', { user: { role: 'guest' } });
  }
</script>

<div class="login-container" transition:fade>
  <div class="login-box">
    <h1>Bienvenido</h1>
    <form on:submit|preventDefault={handleLogin}>
      {#if error}
        <p class="error" transition:fade>{error}</p>
      {/if}
      <div class="input-group">
        <label for="email">Email</label>
        <input type="email" id="email" bind:value={email} required disabled={isLoading} />
      </div>
      <div class="input-group">
        <label for="password">Contraseña</label>
        <input type="password" id="password" bind:value={password} required disabled={isLoading} />
      </div>
      <button type="submit" class="btn-login" disabled={isLoading}>
        {isLoading ? 'Cargando...' : 'Iniciar Sesión'}
      </button>
    </form>
    <button on:click={handleGuest} class="btn-guest" disabled={isLoading}>Entrar como Invitado</button>
  </div>
</div>

<style>
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background: linear-gradient(135deg, #f4f4f9, #fff);
  }
  .login-box {
    background: #fff;
    padding: 2.5rem;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    text-align: center;
    width: 100%;
    max-width: 400px;
  }
  h1 {
    color: #3d3d3d;
    margin-bottom: 2rem;
  }
  .input-group {
    margin-bottom: 1.5rem;
    text-align: left;
  }
  label {
    display: block;
    margin-bottom: 0.5rem;
    color: #555;
  }
  input {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-sizing: border-box;
    transition: border-color 0.2s;
  }
  input:focus {
    border-color: #c75f00;
    outline: none;
  }
  .btn-login {
    width: 100%;
    padding: 0.75rem;
    background-color: #c75f00;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-bottom: 1rem;
    transition: background-color 0.2s;
  }
  .btn-login:hover:not(:disabled) {
    background-color: #a54e00;
  }
  .btn-login:disabled {
    background-color: #ccc;
    cursor: not-allowed;
  }
  .btn-guest {
    width: 100%;
    padding: 0.75rem;
    background: transparent;
    color: #c75f00;
    border: 1px solid #c75f00;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    transition: background-color 0.2s, color 0.2s;
  }
  .btn-guest:hover:not(:disabled) {
    background-color: #c75f00;
    color: #fff;
  }
  .btn-guest:disabled {
    border-color: #ccc;
    color: #ccc;
    cursor: not-allowed;
  }
  .error {
    color: #d9534f;
    margin-bottom: 1rem;
  }
  @media (max-width: 480px) {
    .login-box {
      padding: 1.5rem;
    }
  }
</style>
<script>
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let email = '';
  let password = '';
  let error = null;

  async function handleLogin() {
    error = null;
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
      }

      const token = data.token;
      const payload = JSON.parse(atob(token.split('.')[1]));
      const user = payload.usuario;

      dispatch('loginSuccess', { user });

    } catch (err) {
      console.log('Error capturado en el login:', err);
      error = err.message;
    }
  }

  function handleGuest() {
    dispatch('loginSuccess', { user: { role: 'guest' } });
  }
</script>

<div class="login-container">
  <div class="login-box">
    <h1>Bienvenido</h1>
    <form on:submit|preventDefault={handleLogin}>
      {#if error}
        <p class="error">{error}</p>
      {/if}
      <div class="input-group">
        <label for="email">Email</label>
        <input type="email" id="email" bind:value={email} required>
      </div>
      <div class="input-group">
        <label for="password">Contraseña</label>
        <input type="password" id="password" bind:value={password} required>
      </div>
      <button type="submit" class="btn-login">Iniciar Sesión</button>
    </form>
    <button on:click={handleGuest} class="btn-guest">Entrar como Invitado</button>
  </div>
</div>

<style>
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background-color: #f4f4f9;
  }

  .login-box {
    background: white;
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

  .btn-login:hover {
    background-color: #a54e00;
  }

  .btn-guest {
    width: 100%;
    padding: 0.75rem;
    background-color: transparent;
    color: #c75f00;
    border: 1px solid #c75f00;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    transition: background-color 0.2s, color 0.2s;
  }

  .btn-guest:hover {
    background-color: #c75f00;
    color: white;
  }

  .error {
    color: #d9534f;
    margin-bottom: 1rem;
  }
</style>

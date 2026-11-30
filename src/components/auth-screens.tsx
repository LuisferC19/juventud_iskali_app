import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Iskali } from '@/constants/iskali-theme';
import { useRole, type AppRole } from '@/context/role-context';
import {
  AuthFrame,
  BrandLogo,
  Field,
  PrimaryButton,
  TextButton,
} from '@/components/iskali-ui';

function AuthBrand({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.brand}>
      <BrandLogo size={126} />
      <Text style={styles.authTitle}>{title}</Text>
      <Text style={styles.authSubtitle}>{subtitle}</Text>
    </View>
  );
}

export function LoginScreen() {
  const { signIn } = useRole();
  const [selectedRole, setSelectedRole] = useState<AppRole>('volunteer');

  function continueToApp() {
    signIn(selectedRole);
    router.replace(selectedRole === 'volunteer' ? '/volunteer/home' : '/coordination/home');
  }

  return (
    <AuthFrame>
      <AuthBrand title="Bienvenido" subtitle="Tu tiempo transforma vidas." />

      <View style={styles.roleSelector}>
        {([
          ['volunteer', 'Voluntario'],
          ['coordination', 'Coordinadora'],
        ] as const).map(([role, label]) => {
          const selected = role === selectedRole;
          return (
            <Pressable
              key={role}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setSelectedRole(role)}
              style={[styles.roleOption, selected && styles.roleOptionSelected]}>
              <Text style={[styles.roleOptionText, selected && styles.roleOptionTextSelected]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Field
        label="Correo electrónico"
        icon="✉"
        placeholder="tu.correo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Field
        label="Contraseña"
        icon="⌑"
        placeholder="Ingresa tu contraseña"
        secureTextEntry
        autoComplete="current-password"
      />
      <TextButton title="¿Olvidaste tu contraseña?" onPress={() => router.push('/forgot-password')} />
      <PrimaryButton title="Iniciar sesión" onPress={continueToApp} />

      <View style={styles.helpText}>
        <Text style={styles.helper}>Modo de demostración: el acceso no valida una cuenta.</Text>
        <Text style={styles.helper}>¿Necesitas ayuda para ingresar?</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => Alert.alert('Contacto', 'Escribe a coordinacion@juventudiskali.org')}>
          <Text style={styles.contact}>Contacta a tu coordinación</Text>
        </Pressable>
      </View>
    </AuthFrame>
  );
}

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  function sendCode() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setError('');
    router.push('/verify-code');
  }

  return (
    <AuthFrame>
      <TextButton title="‹  Inicio de sesión" onPress={() => router.back()} />
      <AuthBrand
        title="Recupera tu contraseña"
        subtitle="Ingresa el correo de tu cuenta para continuar con la verificación."
      />
      <Field
        label="Correo electrónico"
        icon="✉"
        placeholder="tu.correo@ejemplo.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          setError('');
        }}
      />
      <Text style={styles.helper}>
        En esta demostración no se envía un correo; el código de prueba aparece en el siguiente paso.
      </Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <PrimaryButton title="Enviar código" onPress={sendCode} />
      <View style={styles.tip}>
        <Text style={styles.tipIcon}>✉</Text>
        <Text style={styles.tipText}>
          En producción, este paso enviará el código a tu correo registrado.
        </Text>
      </View>
      <TextButton title="Volver al inicio de sesión" onPress={() => router.replace('/')} muted />
    </AuthFrame>
  );
}

export function VerifyCodeScreen() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  function verifyCode() {
    if (code !== '123456') {
      setError('El código no es válido. Revisa el código de demostración.');
      return;
    }

    setError('');
    router.push('/reset-password');
  }

  return (
    <AuthFrame>
      <TextButton title="‹  Correo electrónico" onPress={() => router.back()} />
      <AuthBrand
        title="Revisa tu correo"
        subtitle="Ingresa el código de demostración para continuar."
      />
      <Text style={styles.recipient}>Cuenta de demostración</Text>
      <TextButton title="Cambiar correo electrónico" onPress={() => router.back()} />
      <Field
        label="Código de verificación"
        placeholder="• • • • • •"
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={(value) => {
          setCode(value.replace(/[^0-9]/g, ''));
          setError('');
        }}
        style={styles.codeInput}
      />
      <Text style={styles.helper}>El código es válido durante 10 minutos.</Text>
      <Text style={styles.helper}>Código de demostración: 123456</Text>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <PrimaryButton
        title="Verificar código"
        onPress={verifyCode}
        disabled={code.length !== 6}
      />
      <View style={styles.resend}>
        <Text style={styles.helper}>¿No recibiste el código?</Text>
        <TextButton
          title="Reenviar código"
          onPress={() => Alert.alert('Código enviado', 'Revisa tu bandeja de entrada.')}
        />
      </View>
      <TextButton title="Volver al inicio de sesión" onPress={() => router.replace('/')} muted />
    </AuthFrame>
  );
}

export function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  function savePassword() {
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Usa al menos 8 caracteres e incluye letras y números.');
      return;
    }
    if (password !== confirmation) {
      setError('Las contraseñas no coinciden. Confirma la misma contraseña en ambos campos.');
      return;
    }

    setError('');
    setSaved(true);
  }

  if (saved) {
    return (
      <AuthFrame>
        <AuthBrand
          title="Contraseña actualizada"
          subtitle="Ya puedes volver al inicio de sesión."
        />
        <Text style={styles.helper}>
          Esta confirmación es de demostración; el cambio no se sincroniza con un servidor.
        </Text>
        <PrimaryButton title="Volver al inicio de sesión" onPress={() => router.replace('/')} />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <TextButton title="‹  Verificación" onPress={() => router.back()} />
      <AuthBrand
        title="Crea tu nueva contraseña"
        subtitle="Elige una contraseña segura para volver a tu comunidad Iskali."
      />
      <Field
        label="Nueva contraseña"
        icon="⌑"
        placeholder="Mínimo 8 caracteres"
        secureTextEntry
        value={password}
        onChangeText={(value) => {
          setPassword(value);
          setError('');
        }}
      />
      <View style={styles.tip}>
        <Text style={styles.tipText}>✓  Al menos 8 caracteres{'\n'}✓  Incluye letras y números</Text>
      </View>
      <Field
        label="Confirmar nueva contraseña"
        icon="⌑"
        placeholder="Repite tu contraseña"
        secureTextEntry
        value={confirmation}
        onChangeText={(value) => {
          setConfirmation(value);
          setError('');
        }}
      />
      {confirmation.length > 0 && password === confirmation && (
        <Text style={styles.successText}>✓  Las contraseñas coinciden.</Text>
      )}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <PrimaryButton title="Guardar contraseña" onPress={savePassword} />
      <TextButton title="Volver al inicio de sesión" onPress={() => router.replace('/')} muted />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  roleSelector: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: 14,
    backgroundColor: Iskali.greenLight,
  },
  roleOption: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  roleOptionSelected: {
    backgroundColor: Iskali.forest,
  },
  roleOptionText: {
    color: Iskali.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  roleOptionTextSelected: {
    color: '#FFFFFF',
  },
  authTitle: {
    color: Iskali.text,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  authSubtitle: {
    color: Iskali.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 300,
  },
  helper: {
    color: Iskali.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  helpText: {
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  contact: {
    color: Iskali.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 13,
    borderRadius: 12,
    backgroundColor: Iskali.greenLight,
  },
  tipIcon: {
    color: Iskali.forest,
    fontSize: 16,
  },
  tipText: {
    flex: 1,
    color: Iskali.forest,
    fontSize: 12,
    lineHeight: 18,
  },
  recipient: {
    color: Iskali.forest,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  codeInput: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: 7,
    textAlign: 'center',
  },
  resend: {
    alignItems: 'center',
    gap: 0,
  },
  successText: {
    color: Iskali.forest,
    fontSize: 12,
  },
  errorText: {
    color: '#A1352B',
    fontSize: 12,
    lineHeight: 18,
  },
});

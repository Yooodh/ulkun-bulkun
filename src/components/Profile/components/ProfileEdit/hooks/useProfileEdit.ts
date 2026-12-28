'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { toast } from 'sonner';

import { ConfirmToast } from '@/shared/components/ConfirmToast/ConfirmToast';

import {
  resolveResetNickname,
  validateNickname,
} from '@/shared/utils/nicknameUtils';

import { useProfileUpdate } from '@/components/Profile/hooks/useProfileUpdate';

export type ProfileEditValues = {
  nickname: string;
  avatar: string;
  status: string;
  weight: number | null;
  gender: 'male' | 'female' | null;
  birthDate: string | null;
};

type UseProfileEditOptions = {
  user: User;
  initialNickname: string;
  initialAvatar: string;
  initialStatus: string;
  initialIsPublic: boolean;
  initialWeight: number | null;
  initialGender: 'male' | 'female' | null;
  initialBirthDate: string | null;
  onUpdate: (values: ProfileEditValues) => void | Promise<void>;
  onEditingChange: (editing: boolean) => void;
};

export function useProfileEdit({
  user,
  initialNickname,
  initialAvatar,
  initialStatus,
  initialIsPublic,
  initialWeight,
  initialGender,
  initialBirthDate,
  onUpdate,
  onEditingChange,
}: UseProfileEditOptions) {
  const [nickname, setNickname] = useState(initialNickname);
  const [status, setStatus] = useState(initialStatus);
  const [avatar, setAvatar] = useState(initialAvatar);
  const [weight, setWeight] = useState(
    initialWeight != null ? String(initialWeight) : '',
  );
  const [gender, setGender] = useState<'male' | 'female' | null>(initialGender);
  const [birthDate, setBirthDate] = useState(initialBirthDate ?? '');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadedAvatarsRef = useRef<string[]>([]);
  const {
    uploadImage,
    deleteAvatar,
    saveFullProfile,
    resetProfile,
    deleteAccount,
    uploading,
  } = useProfileUpdate(user);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const publicUrl = await uploadImage(file);
    if (!publicUrl) return;

    if (
      avatar !== initialAvatar &&
      uploadedAvatarsRef.current.includes(avatar)
    ) {
      await deleteAvatar(avatar);
      uploadedAvatarsRef.current = uploadedAvatarsRef.current.filter(
        (url) => url !== avatar,
      );
    }

    uploadedAvatarsRef.current.push(publicUrl);
    setAvatar(publicUrl);
  };

  const handleSave = () => {
    const { normalizedNickname, errorMessage: nicknameError } =
      validateNickname(nickname);
    const trimmedStatus = status.trim();

    if (nicknameError) {
      toast.info(nicknameError, { id: 'profile-edit-validation' });
      return;
    }
    if (trimmedStatus.length < 2) {
      toast.info('상태 메시지는 최소 2글자 이상 입력해 주세요.', {
        id: 'profile-edit-validation',
      });
      return;
    }
    if (trimmedStatus.length > 20) {
      toast.info('상태 메시지는 최대 20글자까지 가능합니다.', {
        id: 'profile-edit-validation',
      });
      return;
    }

    const parsedWeight = weight.trim() !== '' ? Number(weight) : null;
    if (
      parsedWeight !== null &&
      (Number.isNaN(parsedWeight) || parsedWeight < 30 || parsedWeight > 300)
    ) {
      toast.info('체중은 30kg ~ 300kg 사이로 입력해 주세요.', {
        id: 'profile-edit-validation',
      });
      return;
    }

    const trimmedBirthDate = birthDate.trim();
    if (trimmedBirthDate) {
      const birth = new Date(trimmedBirthDate);
      const today = new Date();
      if (Number.isNaN(birth.getTime()) || birth > today) {
        toast.info('생년월일을 올바르게 입력해 주세요.', {
          id: 'profile-edit-validation',
        });
        return;
      }
      const age = today.getFullYear() - birth.getFullYear();
      if (age > 120 || age < 10) {
        toast.info('생년월일을 다시 확인해 주세요.', {
          id: 'profile-edit-validation',
        });
        return;
      }
    }

    ConfirmToast(
      '정말 변경하시겠습니까?',
      async () => {
        const saved = await saveFullProfile(
          normalizedNickname,
          trimmedStatus,
          avatar,
          initialIsPublic,
          parsedWeight,
          gender,
          trimmedBirthDate || null,
        );
        if (!saved) return;

        if (initialAvatar && initialAvatar !== avatar) {
          await deleteAvatar(initialAvatar);
        }
        uploadedAvatarsRef.current = [];
        await onUpdate({
          nickname: normalizedNickname,
          avatar,
          status: trimmedStatus,
          weight: parsedWeight,
          gender,
          birthDate: trimmedBirthDate || null,
        });
        onEditingChange(false);
        toast.success('프로필이 변경되었습니다!', { id: 'profile-edit-save' });
      },
      undefined,
      'profile-edit-save-confirm',
    );
  };

  const handleCancel = () => {
    const isChanged =
      nickname !== initialNickname ||
      status !== initialStatus ||
      avatar !== initialAvatar ||
      weight !== (initialWeight != null ? String(initialWeight) : '') ||
      gender !== initialGender ||
      birthDate !== (initialBirthDate ?? '');

    if (!isChanged) {
      onEditingChange(false);
      return;
    }

    ConfirmToast(
      '수정 중인 내용은 저장되지 않습니다. 취소하시겠습니까?',
      async () => {
        for (const uploadedAvatar of uploadedAvatarsRef.current) {
          await deleteAvatar(uploadedAvatar);
        }
        uploadedAvatarsRef.current = [];
        onEditingChange(false);
      },
      undefined,
      'profile-edit-cancel-confirm',
    );
  };

  const handleReset = () => {
    ConfirmToast(
      '프로필을 처음 상태로 초기화할까요?',
      async () => {
        const metadataNickname =
          user.user_metadata?.full_name || user.user_metadata?.name;
        const defaultNickname = resolveResetNickname(
          metadataNickname,
          initialNickname,
        );
        const reset = await resetProfile(initialNickname);
        if (!reset) return;

        for (const uploadedAvatar of uploadedAvatarsRef.current) {
          await deleteAvatar(uploadedAvatar);
        }
        uploadedAvatarsRef.current = [];

        const defaultAvatar =
          user.user_metadata?.avatar_url || user.user_metadata?.picture || '';
        if (initialAvatar && initialAvatar !== defaultAvatar) {
          await deleteAvatar(initialAvatar);
        }

        const defaultStatus = '울끈불끈!';
        setNickname(defaultNickname);
        setAvatar(defaultAvatar);
        setStatus(defaultStatus);
        setWeight('');
        setGender(null);
        setBirthDate('');
        await onUpdate({
          nickname: defaultNickname,
          avatar: defaultAvatar,
          status: defaultStatus,
          weight: null,
          gender: null,
          birthDate: null,
        });
        onEditingChange(false);
        toast.success('프로필이 초기화되었습니다!', {
          id: 'profile-edit-reset',
        });
      },
      undefined,
      'profile-edit-reset-confirm',
    );
  };

  const handleDeleteAccount = () => {
    ConfirmToast(
      '정말 탈퇴하시겠습니까?',
      () => {
        ConfirmToast(
          '모든 데이터가 삭제되며\n 복구할 수 없습니다.\n 정말 탈퇴하시겠습니까?',
          async () => {
            const deleted = await deleteAccount();
            if (deleted) {
              toast.success('탈퇴가 완료되었습니다.', {
                id: 'profile-edit-delete',
              });
              setTimeout(() => {
                window.location.href = '/';
              }, 1200);
            } else {
              toast.error(
                '탈퇴 처리 중 오류가 발생했습니다. 다시 시도해 주세요.',
                { id: 'profile-edit-delete-error' },
              );
            }
          },
          undefined,
          'profile-edit-delete-confirm-2',
        );
      },
      undefined,
      'profile-edit-delete-confirm-1',
    );
  };

  return {
    nickname,
    setNickname,
    status,
    setStatus,
    avatar,
    weight,
    setWeight,
    gender,
    setGender,
    birthDate,
    setBirthDate,
    fileInputRef,
    uploading,
    handleFileChange,
    handleSave,
    handleCancel,
    handleReset,
    handleDeleteAccount,
  };
}

'use client';

import type { User } from '@supabase/supabase-js';
import { Camera } from 'lucide-react';

import Button from '@/components/shared/Button/Button';
import Avatar from '@/components/shared/Avatar/Avatar';
import Loading from '@/components/shared/Loading/Loading';
import NicknameInput from '@/components/shared/NicknameInput/NicknameInput';

import { useProfileEdit } from './hooks/useProfileEdit';

import styles from './ProfileEdit.module.scss';

type ProfileEditProps = {
  user: User;
  initialNickname: string;
  initialAvatar: string;
  initialStatus: string;
  initialIsPublic: boolean;
  initialWeight: number | null;
  initialGender: 'male' | 'female' | null;
  initialBirthDate: string | null;
  onUpdate: (
    nickname: string,
    avatar: string,
    status: string,
    weight: number | null,
    gender: 'male' | 'female' | null,
    birthDate: string | null,
  ) => void;
  onEditingChange: (v: boolean) => void;
};

export default function ProfileEdit({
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
}: ProfileEditProps) {
  const {
    nickname: tempNickname,
    setNickname: setTempNickname,
    status: tempStatus,
    setStatus: setTempStatus,
    avatar: tempAvatar,
    weight: tempWeight,
    setWeight: setTempWeight,
    gender: tempGender,
    setGender: setTempGender,
    birthDate: tempBirthDate,
    setBirthDate: setTempBirthDate,
    fileInputRef,
    uploading,
    handleFileChange,
    handleSave,
    handleCancel,
    handleReset,
    handleDeleteAccount,
  } = useProfileEdit({
    user,
    initialNickname,
    initialAvatar,
    initialStatus,
    initialIsPublic,
    initialWeight,
    initialGender,
    initialBirthDate,
    onUpdate: (values) =>
      onUpdate(
        values.nickname,
        values.avatar,
        values.status,
        values.weight,
        values.gender,
        values.birthDate,
      ),
    onEditingChange,
  });

  return (
    <div className={styles.editContainer}>
      <div className={styles.editWrapper}>
        <div className={styles.avatarContainer}>
          <div
            className={styles.avatarWrapper}
            onClick={() => !uploading && fileInputRef.current?.click()}
          >
            <Avatar
              src={tempAvatar}
              alt={`${tempNickname}님의 프로필 편집`}
              size={85}
              bordered={false}
            />
            <div
              className={`${styles.avatarOverlay} ${uploading ? styles.uploading : ''}`}
            >
              {uploading ? (
                <Loading size='sm' message='' />
              ) : (
                <Camera size={18} strokeWidth={2} />
              )}
            </div>
          </div>
          <input
            type='file'
            ref={fileInputRef}
            onChange={handleFileChange}
            hidden
            accept='image/*'
          />
        </div>

        <div className={styles.fieldList}>
          <div className={styles.field}>
            <label>상태 메시지</label>
            <div className={styles.inputWrapper}>
              <input
                type='text'
                value={tempStatus}
                onChange={(e) => setTempStatus(e.target.value)}
                placeholder='상태 메시지를 입력해주세요.'
                maxLength={20}
                autoFocus
              />
              <span>{tempStatus.length}/20</span>
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor='profile-nickname'>닉네임</label>
            <NicknameInput
              id='profile-nickname'
              value={tempNickname}
              onChange={setTempNickname}
              variant='profile'
            />
          </div>

          <div className={styles.field}>
            <label>성별</label>
            <div className={styles.genderToggle}>
              <button
                type='button'
                className={`${styles.genderBtn} ${styles.male} ${
                  tempGender === 'male' ? styles.active : ''
                }`}
                onClick={() => setTempGender('male')}
              >
                남성
              </button>
              <button
                type='button'
                className={`${styles.genderBtn} ${styles.female} ${
                  tempGender === 'female' ? styles.active : ''
                }`}
                onClick={() => setTempGender('female')}
              >
                여성
              </button>
            </div>
          </div>

          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>체중 (kg)</label>
              <div className={styles.inputWrapper}>
                <input
                  type='number'
                  value={tempWeight}
                  onChange={(e) => setTempWeight(e.target.value)}
                  placeholder='체중 (선택)'
                  min={30}
                  max={300}
                />
                <span>kg</span>
              </div>
            </div>

            <div className={styles.field}>
              <label>생년월일</label>
              <div className={styles.inputWrapper}>
                <input
                  type='date'
                  className={styles.dateInput}
                  value={tempBirthDate}
                  onChange={(e) => setTempBirthDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.editBtns}>
        <Button variant='ligray' size='md' onClick={handleCancel}>
          취소
        </Button>
        <Button variant='blue' size='md' onClick={handleSave}>
          저장
        </Button>
      </div>

      <div className={styles.dangerZone}>
        <button
          type='button'
          className={styles.dangerLink}
          onClick={handleReset}
        >
          프로필 초기화
        </button>
        <button
          type='button'
          className={`${styles.dangerLink} ${styles.deleteLink}`}
          onClick={handleDeleteAccount}
        >
          회원 탈퇴
        </button>
      </div>
    </div>
  );
}

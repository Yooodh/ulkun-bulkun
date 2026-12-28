'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { ConfirmToast } from '@/shared/components/ConfirmToast/ConfirmToast';
import Pagination from '@/shared/components/Pagination/Pagination';
import Loading from '@/shared/components/Loading/Loading';
import Button from '@/shared/components/Button/Button';
import Empty from '@/shared/components/Empty/Empty';

import { useRecords } from '@/shared/hooks/useRecords';
import { useProfile } from '@/shared/hooks/useProfile';
import { useAuth } from '@/shared/hooks/useAuth';

import { formatDate } from '@/shared/utils/dateUtils';

import { LIFTS } from '@/shared/constants/lifts';

import { StrengthRecord } from '@/shared/types/record';

import WeightCell from './components/WeightCell/WeightCell';

import styles from './RecordList.module.scss';

type RecordListProps = {
  userId?: string;
};

const PAGE_SIZE = 7;

export default function RecordList({ userId }: RecordListProps) {
  const listContainerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const targetId = userId || user?.id;

  const {
    records,
    loading: recordsLoading,
    deleteRecord,
  } = useRecords(targetId);

  const { data: profile, isLoading: profileLoading } = useProfile(targetId);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [manageMode, setManageMode] = useState<boolean>(false);

  const isReadOnly = !!userId;
  const displayName = profile?.nickname || '';
  const isPageLoading = recordsLoading || (isReadOnly && profileLoading);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));

  const safePage = Math.min(currentPage, totalPages);
  const previousPageRef = useRef(safePage);
  const isManageMode = records.length > 0 && manageMode;

  useEffect(() => {
    if (previousPageRef.current === safePage) return;

    previousPageRef.current = safePage;
    listContainerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, [safePage]);

  const paginatedRecords = records.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div ref={listContainerRef} className={styles.listContainer}>
      <div className={styles.titleRow}>
        <h1>
          {displayName && (
            <>
              <strong>{displayName}</strong> 님의{' '}
            </>
          )}
          기록 히스토리
        </h1>

        {!isReadOnly && records.length > 0 && (
          <Button
            variant='toggle'
            shape='round'
            size='sm'
            active={isManageMode}
            className={styles.manageToggle}
            onClick={() => setManageMode((prev) => !prev)}
          >
            {isManageMode ? '완료' : '관리'}
          </Button>
        )}
      </div>

      <div className={styles.contentWrapper}>
        {isPageLoading ? (
          <Loading size='lg' message='기록을 불러오고 있어요!' />
        ) : records.length === 0 ? (
          <Empty
            message={
              isReadOnly
                ? `${displayName}님의 기록이 없습니다.`
                : '아직 기록된 운동이 없어요!'
            }
            subMessage={
              !isReadOnly
                ? '첫 번째 기록을 등록하고 성장을 추적해보세요!'
                : '아직 등록된 기록이 충분하지 않아요.'
            }
          />
        ) : (
          <div
            className={`${styles.listTable} ${isManageMode ? styles.manageOpen : ''}`}
          >
            <table>
              <thead>
                <tr>
                  <th>날짜</th>
                  {LIFTS.map((lift) => (
                    <th key={lift.key}>{lift.shortLabel}</th>
                  ))}
                  <th>합계</th>
                  {!isReadOnly && <th>관리</th>}
                </tr>
              </thead>
              <tbody>
                {paginatedRecords.map((r: StrengthRecord) => {
                  const displayDate = r.recorded_at || r.created_at;

                  return (
                    <tr key={r.id}>
                      <td data-label='날짜'>
                        {/* 날짜 수정 기능 임시 비활성화
                        {!isReadOnly && editingId === r.id ? (
                          <input
                            type='date'
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            onBlur={() => handleBlur(r.id, displayDate)}
                            onKeyDown={(e) =>
                              handleKeyDown(e, r.id, displayDate)
                            }
                            autoFocus
                          />
                        ) : (
                          <span
                            onClick={
                              !isReadOnly
                                ? () => {
                                    setEditingId(r.id);
                                    setEditDate(toInputDate(displayDate));
                                  }
                                : undefined
                            }
                            className={
                              isReadOnly
                                ? styles.pureDate
                                : styles.clickableDate
                            }
                          >
                            {formatDate(displayDate)}
                            {!isReadOnly && ' ✏️'}
                          </span>
                        )}
                        */}
                        <span className={styles.pureDate}>
                          {formatDate(displayDate)}
                        </span>
                      </td>
                      {LIFTS.map((lift) => (
                        <WeightCell
                          key={lift.key}
                          weight={r[lift.key]}
                          reps={r[lift.repsKey] ?? 1}
                          label={lift.shortLabel}
                          className={styles.liftCell}
                        />
                      ))}
                      <td data-label='합계' className={styles.total}>
                        <span className={styles.totalValue}>
                          {r.total_weight === 0 ? '-' : `${r.total_weight}kg`}
                        </span>
                      </td>

                      {!isReadOnly && (
                        <td data-label='관리'>
                          <Button
                            variant='red'
                            size='sm'
                            onClick={() => {
                              ConfirmToast(
                                '정말 삭제하시겠습니까?',
                                async () => {
                                  try {
                                    await deleteRecord(r.id);
                                  } catch {
                                    toast.error('삭제에 실패했습니다.', {
                                      id: 'record-delete-error',
                                    });
                                  }
                                },
                                undefined,
                                'record-delete-confirm',
                              );
                            }}
                          >
                            삭제
                          </Button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {records.length > 0 && (
        <div className={styles.paginationSection}>
          <Pagination
            totalCount={records.length}
            pageSize={PAGE_SIZE}
            currentPage={safePage}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}

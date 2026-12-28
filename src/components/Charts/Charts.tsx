'use client';

import { useState } from 'react';
import { LineChart, Radar, Weight } from 'lucide-react';

import Button from '@/shared/components/Button/Button';

import { useAuth } from '@/shared/hooks/useAuth';
import { useProfile } from '@/shared/hooks/useProfile';

import RecordChart from './components/RecordChart/RecordChart';
import StrengthChart from './components/StrengthChart/StrengthChart';
import BodyweightChart from './components/BodyweightChart/BodyweightChart';

import styles from './Charts.module.scss';

type ChartsProps = { userId?: string };
type ChartView = 'record' | 'strength' | 'bodyweight';

const TABS: {
  key: ChartView;
  label: string;
  title: string;
  icon: React.ReactNode;
}[] = [
  {
    key: 'record',
    label: '성장 곡선',
    title: '성장 곡선',
    icon: <LineChart size={20} />,
  },
  {
    key: 'strength',
    label: '밸런스 분석',
    title: '종목 밸런스',
    icon: <Radar size={20} />,
  },
  {
    key: 'bodyweight',
    label: '체중 대비',
    title: '체중 대비 밸런스',
    icon: <Weight size={20} />,
  },
];

export default function Charts({ userId }: ChartsProps) {
  const { user } = useAuth();
  const targetId = userId || user?.id;
  const { data: profile } = useProfile(targetId);

  const [activeView, setActiveView] = useState<ChartView>('record');
  const [mountedViews, setMountedViews] = useState<Record<ChartView, boolean>>({
    record: true,
    strength: false,
    bodyweight: false,
  });

  const [hasData, setHasData] = useState<Record<ChartView, boolean | null>>({
    record: null,
    strength: null,
    bodyweight: null,
  });

  const handleTabClick = (view: ChartView) => {
    setActiveView(view);
    setMountedViews((prev) => (prev[view] ? prev : { ...prev, [view]: true }));
  };

  const handleHasDataChange = (view: ChartView) => (value: boolean) => {
    setHasData((prev) =>
      prev[view] === value ? prev : { ...prev, [view]: value },
    );
  };

  const activeTab = TABS.find((tab) => tab.key === activeView) ?? TABS[0];
  const displayName = profile?.nickname || '';

  const shouldUseAutoHeight = hasData[activeView] !== true;

  const tabButtons = (
    <div className={styles.tabGroup}>
      {TABS.map((tab) => (
        <Button
          key={tab.key}
          type='button'
          variant='toggle'
          size='sm'
          active={activeView === tab.key}
          className={styles.tabBtn}
          onClick={() => handleTabClick(tab.key)}
          aria-label={tab.label}
          title={tab.label}
        >
          {tab.icon}
        </Button>
      ))}
    </div>
  );

  return (
    <div
      className={`${styles.container} ${
        shouldUseAutoHeight ? styles.autoContainer : ''
      }`}
    >
      <div className={styles.header}>
        <h1>
          {displayName && (
            <>
              <strong>{displayName}</strong> 님의{' '}
            </>
          )}
          {activeTab.title}
        </h1>
        {tabButtons}
      </div>

      <div
        className={`${styles.contentWrapper} ${
          shouldUseAutoHeight ? styles.auto : ''
        }`}
      >
        {mountedViews.record && (
          <div
            className={`${styles.chartPane} ${
              activeView === 'record'
                ? styles.active
                : shouldUseAutoHeight
                  ? styles.hidden
                  : styles.inactive
            } ${activeView === 'record' && hasData.record !== true ? styles.auto : ''}`}
          >
            <RecordChart
              userId={userId}
              isActive={activeView === 'record'}
              onHasDataChange={handleHasDataChange('record')}
            />
          </div>
        )}

        {mountedViews.strength && (
          <div
            className={`${styles.chartPane} ${
              activeView === 'strength'
                ? styles.active
                : shouldUseAutoHeight
                  ? styles.hidden
                  : styles.inactive
            } ${
              activeView === 'strength' && hasData.strength !== true
                ? styles.auto
                : ''
            }`}
          >
            <StrengthChart
              userId={userId}
              isActive={activeView === 'strength'}
              onHasDataChange={handleHasDataChange('strength')}
            />
          </div>
        )}

        {mountedViews.bodyweight && (
          <div
            className={`${styles.chartPane} ${
              activeView === 'bodyweight'
                ? styles.active
                : shouldUseAutoHeight
                  ? styles.hidden
                  : styles.inactive
            } ${
              activeView === 'bodyweight' && hasData.bodyweight !== true
                ? styles.auto
                : ''
            }`}
          >
            <BodyweightChart
              userId={userId}
              isActive={activeView === 'bodyweight'}
              onHasDataChange={handleHasDataChange('bodyweight')}
            />
          </div>
        )}
      </div>
    </div>
  );
}

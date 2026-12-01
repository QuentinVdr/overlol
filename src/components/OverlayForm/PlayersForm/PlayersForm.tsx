'use client';

import { TOverlay } from '@/types/OverlayType';
import { TeamEnum } from '@/types/TeamEnum';
import { DragEvent, useState } from 'react';
import { Control, UseFormGetValues, UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { PlayerForm } from './PlayerForm';

type PlayersFormProps = {
  register: UseFormRegister<TOverlay>;
  setValue: UseFormSetValue<TOverlay>;
  getValues: UseFormGetValues<TOverlay>;
  control: Control<TOverlay>;
  teamName: TeamEnum;
};

export function PlayersForm({
  register,
  setValue,
  getValues,
  control,
  teamName,
}: Readonly<PlayersFormProps>) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const resetDrag = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (e: DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: DragEvent, dropIndex: number) => {
    e.preventDefault();

    const teamPlayers = getValues(teamName);
    if (draggedIndex === null || draggedIndex === dropIndex || !teamPlayers) {
      resetDrag();
      return;
    }

    // Move the dragged player to the drop position
    const players = [...teamPlayers];
    const [draggedPlayer] = players.splice(draggedIndex, 1);
    players.splice(dropIndex, 0, draggedPlayer);
    setValue(teamName, players, { shouldDirty: true });

    resetDrag();
  };

  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2, 3, 4].map((i) => (
        <PlayerForm
          key={`${teamName}-${i}`}
          register={register}
          setValue={setValue}
          control={control}
          fieldPrefix={`${teamName}.${i}`}
          onDragStart={() => setDraggedIndex(i)}
          onDragEnd={resetDrag}
          onDragOver={(e) => handleDragOver(e, i)}
          onDragLeave={() => setDragOverIndex(null)}
          onDrop={(e) => handleDrop(e, i)}
          isDragging={draggedIndex === i}
          isDragOver={dragOverIndex === i}
          // Indicator sits above the row when dragging upwards
          showIndicatorAbove={draggedIndex !== null && draggedIndex > i}
        />
      ))}
    </div>
  );
}

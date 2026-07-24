// Copyright (C) 2017-2023 Smart code 203358507

export const LOW_BUFFER_RUNWAY_SECONDS = 10;

export type StreamQualityStatus = 'checking' | 'limited' | 'good' | 'fair' | 'poor';

export type StreamQualityReason = 'checking' | 'no-buffer-data' | 'cached' | 'keeping-up' | 'buffer-healthy' | 'draining' | 'buffer-low';

export type StreamQuality = {
    status: StreamQualityStatus,
    reason: StreamQualityReason,
};

type StreamQualityInput = {
    ready: boolean,
    cached: boolean,
    bufferRunway: number | null,
    keepingUp: boolean | null,
};

const playbackRate = (playbackSpeed: unknown): number => {
    return typeof playbackSpeed === 'number' && Number.isFinite(playbackSpeed) && playbackSpeed > 0 ? playbackSpeed : 1;
};

export const bufferRunwaySeconds = (buffered: unknown, time: unknown, playbackSpeed: unknown): number | null => {
    if (typeof buffered !== 'number' || !Number.isFinite(buffered) || typeof time !== 'number' || !Number.isFinite(time)) {
        return null;
    }
    return Math.floor(Math.max(0, buffered - time) / 1000 / playbackRate(playbackSpeed));
};

export const isKeepingUp = (downloadSpeed: unknown, streamLen: unknown, duration: unknown, playbackSpeed: unknown): boolean | null => {
    if (typeof downloadSpeed !== 'number' || !Number.isFinite(downloadSpeed) ||
        typeof streamLen !== 'number' || !Number.isFinite(streamLen) || streamLen <= 0 ||
        typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) {
        return null;
    }
    const requiredDownloadSpeed = (streamLen / (duration / 1000)) * playbackRate(playbackSpeed);
    return downloadSpeed >= requiredDownloadSpeed;
};

export const deriveStreamQuality = ({ ready, cached, bufferRunway, keepingUp }: StreamQualityInput): StreamQuality => {
    if (!ready) {
        return { status: 'checking', reason: 'checking' };
    }
    if (cached) {
        return { status: 'good', reason: 'cached' };
    }
    if (bufferRunway === null) {
        return { status: 'limited', reason: 'no-buffer-data' };
    }
    if (keepingUp === true) {
        return { status: 'good', reason: 'keeping-up' };
    }
    if (bufferRunway < LOW_BUFFER_RUNWAY_SECONDS) {
        return { status: 'poor', reason: 'buffer-low' };
    }
    if (keepingUp === false) {
        return { status: 'fair', reason: 'draining' };
    }
    return { status: 'good', reason: 'buffer-healthy' };
};

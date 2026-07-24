// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const { useTranslation } = require('react-i18next');
const classNames = require('classnames');
const PropTypes = require('prop-types');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Button } = require('stremio/components');
const formatTime = require('../ControlBar/SeekBar/formatTime');
const styles = require('./styles.less');

const QUALITY = {
    'checking': { tone: 'neutral', labelKey: 'PLAYER_QUALITY_CHECKING' },
    'limited': { tone: 'neutral', labelKey: 'PLAYER_QUALITY_LIMITED' },
    'good': { tone: 'good', labelKey: 'PLAYER_QUALITY_GOOD' },
    'fair': { tone: 'fair', labelKey: 'PLAYER_QUALITY_FAIR' },
    'poor': { tone: 'poor', labelKey: 'PLAYER_QUALITY_POOR' },
};

const VERDICTS = {
    'checking': 'PLAYER_QUALITY_VERDICT_CHECKING',
    'no-buffer-data': 'PLAYER_QUALITY_VERDICT_LIMITED',
    'cached': 'PLAYER_QUALITY_VERDICT_CACHED',
    'keeping-up': 'PLAYER_QUALITY_VERDICT_KEEPING_UP',
    'buffer-healthy': 'PLAYER_QUALITY_VERDICT_BUFFER_HEALTHY',
    'draining': 'PLAYER_QUALITY_VERDICT_DRAINING',
    'buffer-low': 'PLAYER_QUALITY_VERDICT_BUFFER_LOW',
};

const StatisticsMenu = React.memo(React.forwardRef(({ className, quality, qualityReason, bufferRunway, keepingUp, peers, speed, completed, infoHash }, ref) => {
    const { t } = useTranslation();
    const [detailsOpen, setDetailsOpen] = React.useState(false);
    const state = QUALITY[quality] || QUALITY['checking'];
    const verdictKey = VERDICTS[qualityReason] || VERDICTS['checking'];
    const ready = quality !== 'checking';
    const cached = qualityReason === 'cached';
    const bufferKnown = Number.isFinite(bufferRunway);

    const onMouseDown = React.useCallback((event) => {
        event.nativeEvent.statisticsMenuClosePrevented = true;
    }, []);
    const toggleDetails = React.useCallback(() => {
        setDetailsOpen((open) => !open);
    }, []);
    const onToggleKeyDown = React.useCallback((event) => {
        if (event.key === ' ' || event.key === 'Spacebar') {
            event.preventDefault();
            setDetailsOpen((open) => !open);
        }
    }, []);

    const bufferValue = cached ?
        t('PLAYER_SIGNAL_BUFFER_VALUE_CACHED')
        :
        bufferKnown ?
            formatTime(bufferRunway * 1000)
            :
            t('PLAYER_SIGNAL_BUFFER_VALUE_UNKNOWN');

    const speedMeaning = !cached && keepingUp === true ?
        t('PLAYER_SIGNAL_SPEED_MEANING_OK')
        :
        !cached && keepingUp === false ?
            t('PLAYER_SIGNAL_SPEED_MEANING_SLOW')
            :
            '';

    return (
        <div ref={ref} className={classNames(className, styles['statistics-menu-container'])} onMouseDown={onMouseDown}>
            <div className={styles['header']}>
                <div className={styles['title']}>
                    {t('PLAYER_STREAM_QUALITY')}
                </div>
                <div className={classNames(styles['status-label'], styles[`tone-${state.tone}`])}>
                    {t(state.labelKey)}
                </div>
            </div>
            <div className={styles['verdict']}>
                {t(verdictKey)}
            </div>
            {
                ready ?
                    <React.Fragment>
                        <div className={styles['divider']} />
                        <div className={styles['signals']}>
                            <div className={styles['signal']}>
                                <div className={styles['signal-head']}>
                                    <div className={styles['label']}>
                                        {t('PLAYER_SIGNAL_SOURCES')}
                                    </div>
                                    <div className={styles['value']}>
                                        { peers }
                                    </div>
                                </div>
                                <div className={styles['meaning']}>
                                    {t('PLAYER_SIGNAL_SOURCES_MEANING')}
                                </div>
                            </div>
                            <div className={styles['signal']}>
                                <div className={styles['signal-head']}>
                                    <div className={styles['label']}>
                                        {t('PLAYER_SIGNAL_BUFFER')}
                                    </div>
                                    <div className={styles['value']}>
                                        { bufferValue }
                                    </div>
                                </div>
                                {
                                    !cached && bufferKnown ?
                                        <div className={styles['meaning']}>
                                            {t('PLAYER_SIGNAL_BUFFER_MEANING')}
                                        </div>
                                        :
                                        null
                                }
                            </div>
                            <div className={styles['signal']}>
                                <div className={styles['signal-head']}>
                                    <div className={styles['label']}>
                                        {t('PLAYER_SPEED')}
                                    </div>
                                    <div className={styles['value']}>
                                        {`${speed} ${t('MB_S')}`}
                                    </div>
                                </div>
                                {
                                    speedMeaning ?
                                        <div className={styles['meaning']}>
                                            { speedMeaning }
                                        </div>
                                        :
                                        null
                                }
                            </div>
                        </div>
                        <div className={styles['divider']} />
                        <div className={styles['technical']}>
                            <Button className={styles['technical-toggle']} onClick={toggleDetails} onKeyDown={onToggleKeyDown} role={'button'} aria-expanded={detailsOpen} aria-controls={'statistics-technical-details'}>
                                <Icon className={classNames(styles['chevron'], { [styles['open']]: detailsOpen })} name={'caret-down'} aria-hidden={true} />
                                <div className={styles['technical-label']}>
                                    {t('PLAYER_MORE_DETAILS')}
                                </div>
                            </Button>
                            <div className={classNames(styles['collapsible'], { [styles['open']]: detailsOpen })}>
                                <div className={styles['collapsible-inner']}>
                                    <div className={styles['technical-content']} id={'statistics-technical-details'} aria-hidden={!detailsOpen}>
                                        <div className={styles['detail-row']}>
                                            <div className={styles['label']}>
                                                {t('PLAYER_COMPLETED')}
                                            </div>
                                            <div className={styles['value']}>
                                                { Math.min(completed, 100) } %
                                            </div>
                                        </div>
                                        <div className={styles['info-hash']}>
                                            <div className={styles['label']}>
                                                {t('PLAYER_INFO_HASH')}
                                            </div>
                                            <div className={styles['info-hash-value']}>
                                                { infoHash }
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </React.Fragment>
                    :
                    null
            }
        </div>
    );
}));

StatisticsMenu.propTypes = {
    className: PropTypes.string,
    quality: PropTypes.string,
    qualityReason: PropTypes.string,
    bufferRunway: PropTypes.number,
    keepingUp: PropTypes.bool,
    peers: PropTypes.number,
    speed: PropTypes.number,
    completed: PropTypes.number,
    infoHash: PropTypes.string,
};

module.exports = StatisticsMenu;

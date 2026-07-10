'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

// Утилиты для работы с куки вынесены за пределы компонента
function setCookie(name: string, value: string, days = 30) {
	const date = new Date()
	date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
	const expires = 'expires=' + date.toUTCString()
	document.cookie =
		name + '=' + encodeURIComponent(value) + ';' + expires + ';path=/'
}

function getCookie(name: string) {
	const nameEQ = name + '='
	const ca = document.cookie.split(';')
	for (let i = 0; i < ca.length; i++) {
		let c = ca[i].trim()
		if (c.indexOf(nameEQ) === 0)
			return decodeURIComponent(c.substring(nameEQ.length, c.length))
	}
	return null
}

// Полный массив логов из вашего JS
const logData = [
	{
		code: '781204',
		status: 'good',
		msg: 'auth_session_restore completed without conflicts',
	},
	{
		code: '739105',
		status: 'error',
		msg: 'auth_token_refresh_failed invalid refresh context',
	},
	{
		code: '902347',
		status: 'warning',
		msg: 'ui_render_queue skipped delayed frame update',
	},
	{
		code: '905337',
		status: 'error',
		msg: 'database_cursor_lost while reading transaction batch',
	},
	{
		code: '317945',
		status: 'error',
		msg: 'db_connection_pool_timeout while requesting',
	},
	{
		code: '357291',
		status: 'error',
		msg: 'background_sync_lag exceeded configured interval',
	},
	{
		code: '845601',
		status: 'good',
		msg: 'file_descriptor_cleanup released inactive handles',
	},
	{
		code: '739105',
		status: 'error',
		msg: 'auth_token_refresh_failed invalid refresh context',
	},
	{
		code: '481726',
		status: 'warning',
		msg: 'ui_render_queue delayed frame dispatch exceeded 900ms',
	},
	{
		code: '349781',
		status: 'error',
		msg: 'deprecated_api_route invoked by legacy_client_bridge',
	},
	{
		code: '739105',
		status: 'error',
		msg: 'auth_token_refresh_failed invalid refresh context',
	},
	{
		code: '845601',
		status: 'good',
		msg: 'recovery_checkpoint_restored successfully after restart',
	},
	{
		code: '905337',
		status: 'error',
		msg: 'database_cursor_lost while reading transaction batch',
	},
	{
		code: '739604',
		status: 'good',
		msg: 'auth_token_refreshed before expiration window',
	},
	{
		code: '612804',
		status: 'warning',
		msg: 'retry_policy_triggered after unstable endpoint response',
	},
	{
		code: '268491',
		status: 'good',
		msg: 'cache_prune_completed stale entries removed',
	},
	{
		code: '357291',
		status: 'error',
		msg: 'websocket_handshake_timeout remote peer not responding',
	},
	{
		code: '915372',
		status: 'good',
		msg: 'database_connection_recovered after transient failure',
	},
	{
		code: '846530',
		status: 'error',
		msg: 'memory_usage_spike observed in image_decode_worker',
	},
	{
		code: '528416',
		status: 'error',
		msg: 'websocket_handshake_timeout remote peer not responding',
	},
	{
		code: '773092',
		status: 'error',
		msg: 'filesystem_lock_conflict unable to acquire write handle',
	},
	{
		code: '506128',
		status: 'warning',
		msg: 'network_jitter_high packet variance above threshold',
	},
	{
		code: '149285',
		status: 'warning',
		msg: 'service_health_probe returned degraded status',
	},
	{
		code: '624319',
		status: 'error',
		msg: 'module_loader_failed unresolved dependency',
	},
	{
		code: '790463',
		status: 'error',
		msg: 'telemetry_upload_slow pending metrics queue growing',
	},
]

export default function ScanPage() {
	const [logs, setLogs] = useState<typeof logData>([])
	const [errorCount, setErrorCount] = useState(0)
	const [progress, setProgress] = useState(0)
	const [showModal, setShowModal] = useState(false)
	const [savedClickId, setSavedClickId] = useState('')
	const logBodyRef = useRef<HTMLDivElement>(null)

	// 1. Логика сохранения Click ID
	useEffect(() => {
		const urlParams = new URLSearchParams(window.location.search)
		let currentClickId =
			urlParams.get('clickid') ||
			urlParams.get('clk_id') ||
			urlParams.get('click_id') ||
			''

		if (currentClickId) {
			localStorage.setItem('clickid', currentClickId)
			setCookie('clickid', currentClickId, 30) // Сохраняем в куки на 30 дней
		} else {
			// Если в URL нет, ищем в localStorage, а затем в куках
			currentClickId =
				localStorage.getItem('clickid') || getCookie('clickid') || ''
		}

		setSavedClickId(currentClickId)
	}, [])

	// 2. Логика сканирования
	useEffect(() => {
		let currentIndex = 0
		let errors = 0
		const totalLogs = logData.length

		const scanInterval = setInterval(() => {
			if (currentIndex >= totalLogs) {
				clearInterval(scanInterval)
				setTimeout(() => setShowModal(true), 1500) // Показываем модалку через 1.5 сек
				return
			}

			const currentLog = logData[currentIndex]

			if (currentLog.status === 'error') {
				errors++
				setErrorCount(errors)
			}

			setLogs(prev => [...prev, currentLog])

			const percent = ((currentIndex + 1) / totalLogs) * 100
			setProgress(percent)

			currentIndex++
		}, 150)

		return () => clearInterval(scanInterval)
	}, [])

	// 3. Автоскролл логов
	useEffect(() => {
		if (logBodyRef.current) {
			logBodyRef.current.scrollTop = logBodyRef.current.scrollHeight
		}
	}, [logs])

	// Формируем финальную ссылку, передавая Click ID на следующий шаг (опционально)
	const nextHref = savedClickId
		? `/home-email?clickid=${savedClickId}`
		: '/home-email'

	return (
		<div className='app-container'>
			{/* Шапка таблицы */}
			<div className='log-header'>
				<p className='col-code'>Code</p>
				<p className='col-process'>Process</p>
				<p className='col-msg'>Message</p>
			</div>

			{/* Тело логов */}
			<div className='log-body' ref={logBodyRef}>
				{logs.map((log, index) => (
					<div key={index} className='log-row'>
						<div className='col-code'>{log.code}</div>
						<div className='col-process'>
							<span className={`status-badge status-${log.status}`}>
								{log.status}
							</span>
						</div>
						<div className='col-msg'>{log.msg}</div>
					</div>
				))}
			</div>

			{/* Область сканирования */}
			<div className='scan-area'>
				{/* Прогресс бар */}
				<div className='progress-wrapper'>
					<div className='progress-fill' style={{ width: `${progress}%` }} />
					<div className='progress-text'>
						{progress >= 100 ? `DETECTED ISSUES: ${errorCount}` : 'DETECTION'}
					</div>
				</div>

				<div className='scan-subtitle'>
					Please wait — device scan is running.
				</div>

				<div className='check-title'>CHECKING FOR...</div>

				{/* Список проверок и иконки */}
				<div className='check-list'>
					<div className='check-item'>
						Security Weaknesses
						<div
							className='icon-state icon-empty'
							style={{ display: progress > 30 ? 'none' : 'flex' }}
						></div>
						<div
							className='icon-state icon-alert'
							style={{ display: progress > 30 ? 'flex' : 'none' }}
						>
							!
						</div>
					</div>
					<div className='check-item'>
						Suspicious Links & Malware
						<div
							className='icon-state icon-empty'
							style={{ display: progress > 65 ? 'none' : 'flex' }}
						></div>
						<div
							className='icon-state icon-alert'
							style={{ display: progress > 65 ? 'flex' : 'none' }}
						>
							!
						</div>
					</div>
					<div className='check-item'>
						Private Data Exposure
						<div
							className='icon-state icon-empty'
							style={{ display: progress >= 100 ? 'none' : 'flex' }}
						></div>
						<div
							className='icon-state icon-alert'
							style={{ display: progress >= 100 ? 'flex' : 'none' }}
						>
							!
						</div>
					</div>
				</div>
			</div>

			{/* Модальное окно */}
			<div
				className={`modal-overlay ${showModal ? 'active' : ''}`}
				id='alertModal'
			>
				<div className='modal-box'>
					<div className='modal-header'>
						<img src='/img/attention-icon.svg' alt='attention' />
						<div className='modal-title-box'>
							<h2>ATTENTION!</h2>
							<p>
								Your risk level: <span>High</span>
							</p>
						</div>
					</div>

					<div className='modal-data-row'>
						<div className='modal-data-label'>Detected location</div>
						<div className='modal-data-value'>Warsaw, Poland</div>
					</div>
					<div className='modal-data-row'>
						<div className='modal-data-label'>IP detected</div>
						<div className='modal-data-value'>178.223.218.</div>
					</div>
					<div className='modal-data-row'>
						<div className='modal-data-label'>Malware status</div>
						<div className='modal-data-value'>Compromised</div>
					</div>
					<div className='modal-data-row'>
						<div className='modal-data-label'>Wi-Fi protection</div>
						<div className='modal-data-value'>Unsafe monitoring detected</div>
					</div>
					<div className='modal-data-row'>
						<div className='modal-data-label'>Personal data status</div>
						<div className='modal-data-value'>Exposed</div>
					</div>

					<div className='scan-subtitle' style={{ margin: '15px 0 0 0' }}>
						Please wait — device scan is running.
					</div>

					<Link href={nextHref} className='btn-blue but-scan'>
						PROTECT MY DEVICE
					</Link>
				</div>
			</div>
		</div>
	)
}

import React, { useState } from 'react'
import axios from 'axios'

const Communications = () => {
    const [subject, setSubject] = useState('')
    const [body, setBody] = useState('')
    const [sending, setSending] = useState(false)
    const [result, setResult] = useState(null)
    const [error, setError] = useState(null)

    const handleSend = (e) => {
        e.preventDefault()
        if (!subject.trim() || !body.trim()) {
            setError('Subject and message body are required')
            return
        }
        setError(null)
        setResult(null)
        setSending(true)
        axios.post('http://localhost:3000/auth/broadcast_email', {
            subject: subject.trim(),
            bodyHtml: `<p>${body.replace(/\n/g, '<br/>')}</p>`,
            bodyText: body
        }).then(res => {
            if (res.data.Status) {
                setResult(`Sent: ${res.data.Sent} / ${res.data.Total}. Failed: ${res.data.Failed}`)
                setSubject('')
                setBody('')
            } else {
                setError(res.data.Error || 'Failed to send emails')
            }
        }).catch(err => {
            console.log(err)
            setError('Request failed')
        }).finally(() => setSending(false))
    }

    return (
        <div className='container p-3'>
            <h4>Communications</h4>
            <p className='text-muted'>Send announcements to all employees via email.</p>
            {error && <div className='alert alert-danger'>{error}</div>}
            {result && <div className='alert alert-success'>{result}</div>}
            <form onSubmit={handleSend}>
                <div className='mb-3'>
                    <label htmlFor='subject' className='form-label'><strong>Subject</strong></label>
                    <input id='subject' className='form-control' value={subject} onChange={e => setSubject(e.target.value)} placeholder='Holiday update, policy changes, etc.' />
                </div>
                <div className='mb-3'>
                    <label htmlFor='body' className='form-label'><strong>Message</strong></label>
                    <textarea id='body' className='form-control' rows='6' value={body} onChange={e => setBody(e.target.value)} placeholder={'Dear team,\n\n...'} />
                </div>
                <button className='btn btn-primary' disabled={sending}>{sending ? 'Sending...' : 'Send to all employees'}</button>
            </form>
        </div>
    )
}

export default Communications



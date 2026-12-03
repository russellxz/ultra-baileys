import { proto } from '../../../WAProto/index.js'
import { getContentType, normalizeMessageContent } from '../../Utils/messages'

// WhatsApp sends a sticker with sound as Message.audioStickerMessage (field 134, a
// FutureProofMessage) whose inner stickerMessage carries the sound in audioMessage (field 26).
// Without both fields in the proto the whole message decoded to nothing at all.
describe('sticker with sound', () => {
	const wire = () =>
		proto.Message.encode({
			audioStickerMessage: {
				message: {
					stickerMessage: {
						url: 'https://mmg.whatsapp.net/sticker',
						mimetype: 'image/webp',
						isAnimated: true,
						audioMessage: { url: 'https://mmg.whatsapp.net/audio', mimetype: 'audio/ogg; codecs=opus', seconds: 4 }
					}
				}
			},
			messageContextInfo: { messageSecret: new Uint8Array(32) }
		}).finish()

	it('decodes the sticker and its sound', () => {
		const msg = proto.Message.decode(wire())
		const sticker = msg.audioStickerMessage?.message?.stickerMessage
		expect(sticker?.isAnimated).toBe(true)
		expect(sticker?.audioMessage?.seconds).toBe(4)
		expect(sticker?.audioMessage?.mimetype).toBe('audio/ogg; codecs=opus')
	})

	it('is not unwrapped by normalizeMessageContent, so it is still sent as before', () => {
		const content = normalizeMessageContent(proto.Message.decode(wire()))
		expect(content?.audioStickerMessage?.message?.stickerMessage?.audioMessage?.seconds).toBe(4)
		expect(getContentType(content)).not.toBe('stickerMessage')
	})

	it('survives toObject and fromObject', () => {
		const obj = proto.Message.toObject(proto.Message.decode(wire()))
		const again = proto.Message.fromObject(obj)
		expect(again.audioStickerMessage?.message?.stickerMessage?.audioMessage?.seconds).toBe(4)
	})
})

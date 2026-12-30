import dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.resolve(process.cwd(), '../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { PrismaClient, Difficulty, QuestionType } from '@prisma/client';
import type { NoteSection } from './seed-os-ch1-data.js';

const prisma = new PrismaClient();

interface QDef {
  text: string;
  options?: string[];
  answer: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  explanation: string;
  hints: [string, string, string];
}

const NET_CH2_SLIDES: NoteSection[] = [
  {
    id: 'n2-01',
    badge: 'Summary · Slide 1',
    title: 'Chapter 2: Data Communication & Transmission (Summary)',
    summary: 'Condensed from 36 slides with repetition removed — exact terminology, pinouts, formulas & media preserved.',
    flow: {
      steps: [
        { label: 'Analog & Digital', detail: 'Data vs Signals; infinite continuous values vs discrete 0/1 jumps.' },
        { label: 'Signal Properties', detail: 'Amplitude, Peak Amplitude, Period, Frequency, Wavelength & Bandwidth.' },
        { label: 'Transmission Modes', detail: 'Parallel (n wires) vs Serial (Async, Sync, Isochronous).' },
        { label: 'Impairments & SNR', detail: 'Attenuation (dB), Distortion & 4 Noise types + SNR formula.' },
        { label: 'Transmission Media', detail: 'Guided (Twisted Pair, Coax, Fiber) & Unguided (IR, RF, Bluetooth, WLAN).' },
      ],
    },
  },
  {
    id: 'n2-02',
    badge: 'Slides 2–4 · Basics',
    title: 'Analog vs Digital Data & Signals',
    summary: 'Data = raw/unprocessed facts (analyzed → information). A signal = electric current or EM field transporting data.',
    splitCards: [
      {
        title: 'Analog (Continuous)',
        points: [
          'Analog data: continuous (analog clock, human speech wave).',
          'Analog signal: infinitely many levels of intensity; passes through infinite values between A and B.',
        ],
      },
      {
        title: 'Digital (Discrete)',
        points: [
          'Digital data: discrete states (digital clock, 0s and 1s in RAM).',
          'Digital signal: limited number of defined values (often 1 and 0). Vertical lines = sudden jumps between values.',
        ],
      },
    ],
  },
  {
    id: 'n2-03',
    badge: 'Slides 5–9 · Wave Properties',
    title: 'Signal Characteristics & Bandwidth',
    summary: 'Every periodic signal is described by six key measurable parameters:',
    tables: [
      {
        headers: ['Parameter', 'Definition & Unit'],
        rows: [
          ['Amplitude', 'Waveform strength at a given point in time (e.g., +5 V at 0.25 s, 0 V at 0.5 s, −5 V at 0.75 s).'],
          ['Peak Amplitude', 'Absolute value of highest intensity (proportional to energy). Measured in volts (V).'],
          ['Period (T)', 'Time needed to complete 1 cycle. Expressed in seconds (s).'],
          ['Frequency (f)', 'Number of complete cycles per second. Expressed in Hertz (Hz).'],
          ['Wavelength (λ)', 'Distance a simple signal travels in 1 period. Inversely proportional to frequency. Measured in micrometers (microns).'],
          ['Bandwidth', 'Data transmitted in a fixed time. Digital: bps / Bps. Analog: cycles/sec (Hz).'],
        ],
      },
    ],
  },
  {
    id: 'n2-04',
    badge: 'Slides 10–13 · Bit Movement',
    title: 'Parallel vs Serial Transmission',
    summary: 'Data transmission = movement of bits across a medium. Parallel sends n bits/clock tick; Serial sends 1 bit/clock tick.',
    tables: [
      {
        headers: ['Feature', 'Parallel Transmission', 'Serial Transmission'],
        rows: [
          ['Mechanism', 'n wires send n bits simultaneously (each bit has its own wire).', '1 channel; bits follow one after another (parallel↔serial converters).'],
          ['Advantage', 'Speed.', 'Reduces cost (1 line instead of n).'],
          ['Disadvantage', 'High cost (n lines) → limited to short distances.', 'Slower per clock tick than parallel.'],
          ['Subclasses', 'Only 1 way.', '3 subclasses: Asynchronous, Synchronous, Isochronous.'],
        ],
      },
    ],
  },
  {
    id: 'n2-05',
    badge: 'Slides 14–17 · Serial (1/3)',
    title: 'Asynchronous Transmission',
    summary: '"Asynchronous at the byte level, but bits are still synchronized" (receiver resynchronizes at each new byte).',
    keyPoints: [
      'Bits grouped into bytes (usually 8 bits). Start bit (usually 0) marks start; 1+ stop bits (usually 1s) mark end.',
      'Each 8-bit byte grows to ≥ 10 bits (8 data + ≥ 2 signal bits), followed by variable-length gaps (idle channel or stop bits).',
      'Receiver detects start bit → starts timer → counts n bits → looks for stop bit → waits for next start bit.',
      'Slower due to extra bits/gaps, but cheap and effective for low-speed communication. Slide examples: Email, File transfer.',
    ],
  },
  {
    id: 'n2-06',
    badge: 'Slides 18–20 · Serial (2/3)',
    title: 'Synchronous Transmission',
    summary: 'Bit stream combined into longer "frames" (multiple bytes) sent WITHOUT gaps or start/stop bits.',
    keyPoints: [
      'Unbroken string of 1s and 0s; the receiver separates the stream into bytes/characters.',
      'Timing is VERY important — accuracy depends completely on receiver counting incoming bits accurately.',
      'Advantage: SPEED (no extra start/stop bits or gaps to add/remove). Best for high-speed applications (e.g., computer-to-computer, telephony, video conferencing).',
      'Byte synchronization is accomplished in the Data Link layer.',
    ],
  },
  {
    id: 'n2-07',
    badge: 'Slide 21 · Serial (3/3)',
    title: 'Isochronous Transmission',
    summary: 'Guarantees that data arrive at a FIXED rate — essential when uneven delays between frames are unacceptable.',
    keyPoints: [
      'Used in real-time audio and video where synchronous transmission fails due to uneven inter-frame delays.',
      'Example: TV broadcast at 30 images/sec must be viewed at the exact same rate with no inter-frame delay.',
      'Synchronization between characters is NOT enough; the entire stream of bits must be synchronized.',
    ],
  },
  {
    id: 'net2-impairments',
    badge: 'Slides 22–26 · Interactive Visualizer',
    title: 'Transmission Impairments: Attenuation, Distortion & Noise',
    summary: 'Imperfect media mean "what is sent is not what is received." Toggle each impairment to view its waveform & rule!',
  },
  {
    id: 'n2-09',
    badge: 'Slides 23–24 · Impairment 1–2',
    title: 'Attenuation (Decibels) & Distortion',
    splitCards: [
      {
        title: 'Attenuation (Energy Loss)',
        points: [
          'Signal loses energy overcoming resistance (converted to heat — wire gets warm).',
          'Compensated by amplifiers.',
          'Measured in Decibels (dB): relative strength of 2 signals (or 1 signal at 2 points).',
          'Negative dB = attenuated · Positive dB = amplified.',
        ],
      },
      {
        title: 'Distortion (Shape Change)',
        points: [
          'Occurs in composite signals made of different frequencies.',
          'Each frequency component has its own propagation speed → different arrival delay.',
          'Delay differences shift phase (if delay ≠ period duration), altering composite wave shape at receiver.',
        ],
      },
    ],
  },
  {
    id: 'n2-10',
    badge: 'Slides 25–26 · Noise & SNR',
    title: '4 Noise Types & SNR (Signal-to-Noise Ratio)',
    summary: 'Formula: SNR = Average Signal Power / Average Noise Power (ratio of wanted signal to unwanted noise).',
    tables: [
      {
        headers: ['Noise Type', 'Source / Meaning'],
        rows: [
          ['Thermal Noise', 'Random motion of electrons in a wire creating an extra signal.'],
          ['Induced Noise', 'From motors & electrical devices (device = sending antenna; medium = receiving antenna).'],
          ['Crosstalk', 'EMI (Electromagnetic Interference) — effect of one wire on another (computers, audio, networks).'],
          ['Impulse Noise', 'High-energy spike in very short time (power lines, lightning).'],
        ],
      },
    ],
  },
  {
    id: 'n2-11',
    badge: 'Slides 27–28 · Media Intro',
    title: 'Transmission Media Categories',
    summary: 'Broadly anything carrying info from source to destination (free space, metallic cable, or fiber-optic cable).',
    splitCards: [
      {
        title: 'Guided Media (Wired)',
        points: [
          'Twisted-Pair Cable (UTP & STP)',
          'Coaxial Cable (Thicknet & Thinnet)',
          'Fiber-Optic Cable',
        ],
      },
      {
        title: 'Unguided Media (Wireless)',
        points: [
          'Electromagnetic waves through free space (air).',
          'Infrared (IR) · Radio Frequency (RF) · Bluetooth · IEEE 802.11 WLAN.',
        ],
      },
    ],
  },
  {
    id: 'n2-12',
    badge: 'Slides 29–30 · Twisted Pair',
    title: 'Twisted-Pair Cable: UTP vs STP',
    summary: 'Copper wires twisted together to prevent noise (e.g., Cat 5 has 4 pairs = 8 wires).',
    keyPoints: [
      'Connectors: RJ-45 for computers (Ethernet); RJ-11 for telephones.',
      'Cheap and easy to use, but NOT good for long distances.',
      'UTP (Unshielded Twisted Pair): outer jacket + twisted color-coded insulated pairs (no metal shield).',
      'STP (Shielded Twisted Pair): adds overall shield + pair shields (metal casing) to block EM noise and eliminate crosstalk.',
    ],
  },
  {
    id: 'n2-13',
    badge: 'Slides 31–32 · RJ-45 Pinouts',
    title: 'Straight-Through, Crossover & Rollover (Grammar Fixed)',
    summary: 'Fixed Slide 31 "had T568B" → "has T568B". Memorize which devices take which cable!',
    tables: [
      {
        headers: ['Cable Type', 'Pinout Ends', 'Used For (Slide 32)'],
        rows: [
          ['Straight-Through', 'T568B — T568B', 'Switch↔Router · Switch↔PC/Server · Hub↔PC/Server (unlike devices)'],
          ['Crossover (Cross-connect)', 'T568B — T568A', 'Switch↔Switch · Switch↔Hub · Hub↔Hub · Router↔Router · PC↔PC · Router↔PC (like devices)'],
          ['Console (Rollover)', 'T568B — reverse T568B', 'Console management connection'],
        ],
      },
    ],
  },
  {
    id: 'n2-14',
    badge: 'Slide 33 · Coaxial',
    title: 'Coaxial Cable (BNC Connector)',
    summary: 'Copper core surrounded by plastic insulation, braided copper shielding, and outer jacket.',
    keyPoints: [
      'Uses BNC (Bayonet Network Connector).',
      'Attenuation (signal loss over distance) is slight compared to twisted pair.',
      'Cheap, light, flexible, easy to work with, good choice for long distances.',
      'Two types: Thicknet (thicker, better for longer distances, harder to work with, costlier) and Thinnet.',
    ],
  },
  {
    id: 'n2-15',
    badge: 'Slide 34 · Fiber',
    title: 'Fiber-Optic Cable (ST & SC Connectors)',
    summary: 'Optical fibers carry digital data signals as modulated pulses of light.',
    keyPoints: [
      'Good for very high-speed, high-capacity transmission due to signal purity and lack of signal attenuation.',
      'Disadvantages: expensive and requires expertise to install.',
      'Common connectors shown: ST Connector and SC Connector.',
    ],
  },
  {
    id: 'n2-16',
    badge: 'Slide 35 · Wireless Recap',
    title: 'Unguided Media (Wireless) Recap',
    summary: 'Uses electromagnetic waves (same medium carrying radio signals through air) — filtered from Ch 1 overlap:',
    keyPoints: [
      'IR (Infrared): low energy, cannot penetrate walls, one-to-one (remotes).',
      'RF (Radio Frequency): penetrates walls/obstacles; greater range than IR.',
      'Bluetooth: 2.4 GHz, low-speed, short-range, communicates with many devices at once.',
      'WLAN (IEEE 802.11): much higher power level than Bluetooth → greater range.',
    ],
  },
];

const CH2_MCQS: QDef[] = [
  { text: 'What distinguishes an analog signal from a digital signal?', options: ['Analog has discrete 0/1 jumps; digital is smooth', 'Analog passes through infinitely many intensity values; digital has a limited number of defined values', 'Analog uses only fiber optics', 'Digital cannot carry audio'], answer: 'B', difficulty: 'EASY', explanation: 'Analog signals pass through infinite values between A and B; digital signals have limited defined values (often 0 and 1).', hints: ['Infinite vs limited.', 'Continuous vs discrete.', 'Analog infinite; digital limited defined values.'] },
  { text: 'What is Peak Amplitude measured in for electric signals?', options: ['Hertz (Hz)', 'Seconds (s)', 'Volts (V)', 'Micrometers (µm)'], answer: 'C', difficulty: 'EASY', explanation: 'Peak amplitude is the absolute value of highest intensity, normally measured in volts.', hints: ['Signal strength/energy.', 'Starts with V.', 'Volts.'] },
  { text: 'How is wavelength (λ) related to frequency (f)?', options: ['Directly proportional', 'Inversely proportional (high frequency = short wavelength)', 'Completely unrelated', 'Always equal'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 8 states wavelength is inversely proportional to frequency — high frequency implies short wavelength.', hints: ['Fast oscillations = short waves.', 'Opposite directions.', 'Inversely proportional.'] },
  { text: 'What units express bandwidth for digital vs analog devices?', options: ['Digital: Hz; Analog: bps', 'Digital: bps (or Bps); Analog: cycles/sec (Hz)', 'Both use Volts', 'Both use Microns'], answer: 'B', difficulty: 'EASY', explanation: 'Digital bandwidth = bits/sec (bps) or bytes/sec; analog bandwidth = cycles/sec or Hertz (Hz).', hints: ['Bits vs cycles.', 'Slide 9.', 'Digital bps; Analog Hz.'] },
  { text: 'What is the main advantage and main disadvantage of parallel transmission?', options: ['Adv: low cost; Disadv: slow', 'Adv: speed; Disadv: cost (requires n lines, short distances)', 'Adv: long range; Disadv: no wires', 'Adv: fixed rate; Disadv: no clock'], answer: 'B', difficulty: 'EASY', explanation: 'Parallel sends n bits per clock tick (fast), but needs n wires (expensive → short distances).', hints: ['8 bits = 8 wires.', 'Fast but expensive.', 'Speed vs cost.'] },
  { text: 'In asynchronous transmission, what are the usual values of the start bit and stop bit(s)?', options: ['Start = 1, Stop = 0', 'Start = 0, Stop = 1(s)', 'Both always 0', 'No start/stop bits exist'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 14: start bit is usually 0 at beginning of byte; 1 or more stop bits (usually 1s) mark the end.', hints: ['Start drops to 0.', 'Stop returns to 1.', 'Start = 0, Stop = 1(s).'] },
  { text: 'With 1 start bit and 1 stop bit, an 8-bit byte in asynchronous transmission grows to at least how many bits?', options: ['8 bits', '9 bits', '10 bits', '16 bits'], answer: 'C', difficulty: 'EASY', explanation: '8 information bits + at least 2 signaling bits (start + stop) = at least 10 bits.', hints: ['8 + 1 + 1.', 'Slide 15.', '10 bits.'] },
  { text: 'Why is synchronous transmission faster than asynchronous transmission?', options: ['It uses more start and stop bits', 'It has no extra start/stop bits or gaps between bytes inside frames', 'It sends only 1 bit per minute', 'It requires manual typing'], answer: 'B', difficulty: 'EASY', explanation: 'Without extra bits or gaps to insert and strip, fewer bits travel across the link.', hints: ['Unbroken string of 1s and 0s.', 'Less overhead.', 'No extra bits or gaps.'] },
  { text: 'Which serial transmission subclass guarantees data arrive at a FIXED rate (e.g., 30 TV frames/sec)?', options: ['Asynchronous', 'Synchronous', 'Isochronous', 'Parallel'], answer: 'C', difficulty: 'EASY', explanation: 'Isochronous transmission synchronizes the entire bit stream to guarantee a fixed arrival rate for real-time audio/video.', hints: ['Iso = equal/same time.', 'No uneven delays between frames.', 'Isochronous.'] },
  { text: 'What does a NEGATIVE decibel (dB) value indicate?', options: ['The signal was amplified', 'The signal was attenuated (lost energy)', 'The signal has zero noise', 'The wire turned into fiber'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Slide 23: decibel is negative if a signal is attenuated and positive if amplified.', hints: ['Loss = minus sign.', 'Gain = positive.', 'Attenuated.'] },
  { text: 'Which impairment occurs when different frequency components of a composite signal travel at different speeds and arrive out of phase?', options: ['Attenuation', 'Distortion', 'Thermal noise', 'Impulse noise'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Distortion means the signal changes its form or shape because frequency components experience different delays/phases.', hints: ['Composite wave shape changes.', 'Starts with D.', 'Distortion.'] },
  { text: 'Which noise type is caused by the random motion of electrons inside a wire?', options: ['Thermal noise', 'Induced noise', 'Crosstalk', 'Impulse noise'], answer: 'A', difficulty: 'EASY', explanation: 'Thermal noise arises from random electron motion in a wire creating unwanted extra signals.', hints: ['Think heat/temperature.', 'Starts with T.', 'Thermal noise.'] },
  { text: 'Which noise type is called Electromagnetic Interference (EMI) and represents the effect of one wire on another?', options: ['Thermal noise', 'Induced noise', 'Crosstalk', 'Attenuation'], answer: 'C', difficulty: 'EASY', explanation: 'Crosstalk (EMI) occurs when one wire acts as a sending antenna and another as a receiving antenna.', hints: ['Two adjacent wires talking.', 'Starts with C.', 'Crosstalk.'] },
  { text: 'What does a HIGH Signal-to-Noise Ratio (SNR) indicate?', options: ['Signal is heavily corrupted by noise', 'Signal is less corrupted by noise', 'Attenuation is infinite', 'Zero signal power'], answer: 'B', difficulty: 'EASY', explanation: 'SNR = Average Signal Power / Average Noise Power. High SNR = much more wanted signal than unwanted noise.', hints: ['Numerator is signal.', 'Wanted ÷ unwanted.', 'Less corrupted by noise.'] },
  { text: 'Which connectors are used with UTP/STP cables for computers and telephones respectively?', options: ['RJ-11 for PCs; RJ-45 for phones', 'RJ-45 for PCs; RJ-11 for phones', 'BNC for PCs; ST for phones', 'SC for both'], answer: 'B', difficulty: 'EASY', explanation: 'Slide 29: RJ-45 connects computers; RJ-11 connects telephones.', hints: ['8-pin wider plug for Ethernet.', 'Smaller plug for phones.', 'RJ-45 PCs; RJ-11 phones.'] },
  { text: 'Which cable pinout combination defines a CROSSOVER (cross-connect) cable?', options: ['T568B on both ends', 'T568B on one end and T568A on the other', 'T568B and reverse T568B', 'RJ-11 on both ends'], answer: 'B', difficulty: 'MEDIUM', explanation: 'Straight-through = T568B/T568B; Crossover = T568B/T568A; Console/Rollover = T568B/reverse T568B.', hints: ['One end A, one end B.', 'Crossed pairs.', 'T568B — T568A.'] },
  { text: 'According to Slide 32, which connection requires a STRAIGHT-THROUGH cable?', options: ['Switch to switch', 'PC to PC', 'Switch to PC or server', 'Router to router'], answer: 'C', difficulty: 'EASY', explanation: 'Straight-through connects Switch↔Router, Switch↔PC/Server, Hub↔PC/Server. (Router↔PC uses crossover!)', hints: ['Unlike devices.', 'Switch to PC/server or router.', 'Switch to PC or server.'] },
  { text: 'According to Slide 32, which connection requires a CROSSOVER cable?', options: ['Switch to router', 'Switch to PC', 'Hub to server', 'Router to PC'], answer: 'D', difficulty: 'HARD', explanation: 'Slide 32 explicitly lists Router to PC under Crossover (alongside Switch↔Switch, Switch↔Hub, Hub↔Hub, Router↔Router, PC↔PC).', hints: ['Watch the classic exam trick!', 'Both Router & PC are Layer 3 hosts/endpoints.', 'Router to PC.'] },
  { text: 'Which connector is used by coaxial cable?', options: ['RJ-45', 'BNC (Bayonet Network Connector)', 'ST Connector', 'SC Connector'], answer: 'B', difficulty: 'EASY', explanation: 'Coaxial cable uses the BNC connector; fiber-optic uses ST/SC connectors.', hints: ['Starts with B.', 'Bayonet Network Connector.', 'BNC.'] },
  { text: 'Why is fiber-optic cable ideal for very high-speed, high-capacity transmission?', options: ['It uses cheap copper wire', 'It carries modulated pulses of light with signal purity and lack of attenuation', 'It works with RJ-11 plugs', 'It requires zero installation expertise'], answer: 'B', difficulty: 'EASY', explanation: 'Optical fibers transmit pulses of light — pure signal, minimal attenuation — though expensive and needing expertise.', hints: ['Light instead of electricity.', 'No copper resistance.', 'Pulses of light + purity + lack of attenuation.'] },
];

const CH2_BLANKS: QDef[] = [
  { text: 'The number of complete cycles a signal makes per second is called __________ (measured in Hz).', answer: 'frequency|Frequency', explanation: 'Frequency = cycles/sec (Hertz); Period = seconds/cycle.', hints: ['Starts with F.', 'Unit is Hertz.', 'frequency.'] },
  { text: 'Wavelength is normally measured in __________ (microns) instead of meters.', answer: 'micrometers|Micrometers|microns', explanation: 'Distance a simple signal travels in one period.', hints: ['One millionth of a meter.', 'Starts with micro-.', 'micrometers.'] },
  { text: 'In __________ transmission, one bit follows another over a single communication channel.', answer: 'serial|Serial', explanation: 'Serial reduces cost vs parallel (which needs n wires).', hints: ['Opposite of parallel.', '1 bit per tick.', 'serial.'] },
  { text: 'In asynchronous transmission, the extra bit (usually 0) added at the beginning of each byte is the __________ bit.', answer: 'start|Start', explanation: 'Alerts the receiver to the arrival of a new byte.', hints: ['Opposite of stop bit.', 'Starts with S.', 'start.'] },
  { text: 'In synchronous transmission, byte synchronization is accomplished in the __________ layer.', answer: 'data link|Data Link|Data link', explanation: 'Receiver counts bits continuously to split frames into bytes at Layer 2.', hints: ['Layer 2 of OSI.', 'Two words.', 'data link.'] },
  { text: 'Loss of signal energy as it overcomes medium resistance (converting to heat) is called __________.', answer: 'attenuation|Attenuation', explanation: 'Measured in decibels (dB) and compensated with amplifiers.', hints: ['Starts with A.', 'Fixed by amplifiers.', 'attenuation.'] },
  { text: '__________ noise is a high-energy spike in a very short time from power lines or lightning.', answer: 'Impulse|impulse', explanation: 'One of the 4 noise types (Thermal, Induced, Crosstalk, Impulse).', hints: ['Sudden spike.', 'Starts with I.', 'Impulse.'] },
  { text: 'SNR stands for Signal-to-__________ Ratio.', answer: 'Noise|noise', explanation: 'SNR = Average Signal Power / Average Noise Power.', hints: ['N in SNR.', 'Unwanted signal.', 'Noise.'] },
  { text: 'A console cable has T568B on one end and reverse T568B on the other, so it is also called a __________ cable.', answer: 'rollover|Rollover', explanation: 'Used for console access to routers/switches.', hints: ['Starts with R.', 'Flipped end-to-end.', 'rollover.'] },
  { text: 'The two types of coaxial cable are thinnet and __________ (thicker, better for longer distances).', answer: 'thicknet|Thicknet', explanation: 'Thicknet carries signals farther but is costlier and harder to work with.', hints: ['Opposite of thinnet.', 'Starts with T.', 'thicknet.'] },
];

async function seedQuestions(userId: string, courseId: string, chapterId: string, tag: string, mcqs: QDef[], blanks: QDef[]) {
  await prisma.question.deleteMany({ where: { chapterId, tags: { has: tag } } });
  const labels = ['A', 'B', 'C', 'D'];
  for (const q of mcqs) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.MCQ,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch2'],
        options: { create: (q.options || []).map((text, i) => ({ label: labels[i], text, isCorrect: labels[i] === q.answer, orderIndex: i })) },
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  for (const q of blanks) {
    await prisma.question.create({
      data: {
        userId, courseId, chapterId,
        questionText: q.text,
        questionType: QuestionType.FILL_BLANK,
        difficulty: (q.difficulty || 'MEDIUM') as Difficulty,
        marks: 1,
        correctAnswer: q.answer,
        explanation: q.explanation,
        answerProvenance: 'VERIFIED_SOURCE',
        tags: [tag, 'networking', 'ch2'],
        hints: { create: q.hints.map((content, i) => ({ level: i + 1, content, isAiGenerated: false })) },
      },
    });
  }
  console.log(`[Seeded] ${mcqs.length} MCQs + ${blanks.length} Fill-in-Blank = ${mcqs.length + blanks.length} (${tag})`);
}

async function main() {
  if (CH2_MCQS.length !== 20 || CH2_BLANKS.length !== 10) throw new Error(`Expected 20/10, got ${CH2_MCQS.length}/${CH2_BLANKS.length}`);
  const user = await prisma.user.findUnique({ where: { email: 'peter@gmail.com' } });
  if (!user) throw new Error('User peter@gmail.com not found');
  const net = await prisma.course.findFirst({ where: { userId: user.id, title: 'Networking' } });
  if (!net) throw new Error('Networking course not found');

  const chTitle = 'Chapter 2: Data Communication & Transmission';
  let ch = await prisma.chapter.findFirst({ where: { courseId: net.id, title: chTitle } });
  if (!ch) {
    ch = await prisma.chapter.create({
      data: {
        courseId: net.id,
        title: chTitle,
        description: 'Summarized from 36 slides (repetition filtered): Analog/Digital, Signal Metrics, Parallel/Serial, Impairments, SNR & Transmission Media.',
        orderIndex: 2,
      },
    });
  }

  await prisma.studyNote.upsert({
    where: { chapterId: ch.id },
    create: {
      chapterId: ch.id,
      title: 'Chapter 2 · Data Communication & Transmission (Summary)',
      subtitle: `${NET_CH2_SLIDES.length} summarized slides · repetition filtered + exact terminology`,
      estimatedMin: 20,
      sectionsJson: NET_CH2_SLIDES as never,
    },
    update: {
      title: 'Chapter 2 · Data Communication & Transmission (Summary)',
      subtitle: `${NET_CH2_SLIDES.length} summarized slides · repetition filtered + exact terminology`,
      estimatedMin: 20,
      sectionsJson: NET_CH2_SLIDES as never,
    },
  });
  console.log(`[Saved] ${chTitle} → ${NET_CH2_SLIDES.length} slides`);
  await seedQuestions(user.id, net.id, ch.id, 'net-ch2', CH2_MCQS, CH2_BLANKS);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });

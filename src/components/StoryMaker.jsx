// "use client"

// import { useState, useRef, useCallback } from "react"
// import { Button } from "./ui/button"
// import { Card, CardContent } from "./ui/card"
// import { Input } from "./ui/input"
// import { Label } from "./ui/label"
// import { Progress } from "./ui/progress"
// import { Slider } from "./ui/slider"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
// import { Badge } from "./ui/badge"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
// import { Play, Music, ImageIcon, Sparkles, Trash2, RotateCcw } from "lucide-react"
// import { useToast } from "../hooks/use-toast"

// const StoryMaker = () => {
//   const [images, setImages] = useState([])
//   const [audioFile, setAudioFile] = useState(null)
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [progress, setProgress] = useState(0)
//   const [settings, setSettings] = useState({
//     duration: 3,
//     transition: "fade",
//     musicVolume: 50,
//     videoDuration: 35, // Total video duration in seconds
//   })

//   const imageInputRef = useRef(null)
//   const audioInputRef = useRef(null)
//   const canvasRef = useRef(null)
//   const { toast } = useToast()

//   const generateVideo = useCallback(async () => {
//     if (images.length === 0) {
//       toast({
//         title: "No images selected",
//         description: "Please upload at least one image to create your story.",
//         variant: "destructive",
//       })
//       return
//     }

//     setIsProcessing(true)
//     setProgress(0)

//     try {
//       const canvas = canvasRef.current
//       if (!canvas) return

//       const ctx = canvas.getContext("2d")
//       canvas.width = 1080
//       canvas.height = 1920

//       const totalVideoDuration = settings.videoDuration // 30-40 seconds max
//       const durationPerImage = Math.min(settings.duration, totalVideoDuration / images.length)

//       let audioContext = null
//       let audioBuffer = null
//       let audioSource = null

//       if (audioFile) {
//         audioContext = new (window.AudioContext || window.webkitAudioContext)()
//         const arrayBuffer = await audioFile.arrayBuffer()
//         audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
//       }

//       const stream = canvas.captureStream(30) // 30 FPS

//       if (audioContext && audioBuffer) {
//         const dest = audioContext.createMediaStreamDestination()
//         audioSource = audioContext.createBufferSource()

//         const trimmedBuffer = audioContext.createBuffer(
//           audioBuffer.numberOfChannels,
//           Math.min(audioBuffer.length, audioContext.sampleRate * totalVideoDuration),
//           audioContext.sampleRate,
//         )

//         for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
//           const originalData = audioBuffer.getChannelData(channel)
//           const trimmedData = trimmedBuffer.getChannelData(channel)
//           const copyLength = Math.min(originalData.length, trimmedData.length)
//           for (let i = 0; i < copyLength; i++) {
//             trimmedData[i] = originalData[i]
//           }
//         }

//         audioSource.buffer = trimmedBuffer
//         audioSource.loop = false

//         const gainNode = audioContext.createGain()
//         gainNode.gain.value = settings.musicVolume / 100

//         audioSource.connect(gainNode)
//         gainNode.connect(dest)

//         const audioTrack = dest.stream.getAudioTracks()[0]
//         if (audioTrack) {
//           stream.addTrack(audioTrack)
//         }

//         audioSource.start()
//       }

//       const mediaRecorder = new MediaRecorder(stream, {
//         mimeType: "video/webm;codecs=vp9",
//       })

//       const chunks = []

//       mediaRecorder.ondataavailable = (event) => {
//         if (event.data.size > 0) {
//           chunks.push(event.data)
//         }
//       }

//       mediaRecorder.onstop = () => {
//         if (audioSource) {
//           audioSource.stop()
//         }
//         if (audioContext) {
//           audioContext.close()
//         }

//         const blob = new Blob(chunks, { type: "video/webm" })
//         const url = URL.createObjectURL(blob)
//         const a = document.createElement("a")
//         a.href = url
//         a.download = "instagram-story.webm"
//         document.body.appendChild(a)
//         a.click()
//         document.body.removeChild(a)
//         URL.revokeObjectURL(url)

//         toast({
//           title: "Video downloaded!",
//           description: `Your ${totalVideoDuration}s Instagram story video has been saved with audio.`,
//         })
//       }

//       mediaRecorder.start()

//       for (let i = 0; i < images.length; i++) {
//         setProgress((i / images.length) * 90)

//         const img = new Image()
//         img.crossOrigin = "anonymous"

//         await new Promise((resolve) => {
//           img.onload = async () => {
//             const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
//             gradient.addColorStop(0, "#1a1a1a")
//             gradient.addColorStop(0.5, "#2d2d2d")
//             gradient.addColorStop(1, "#1a1a1a")
//             ctx.fillStyle = gradient
//             ctx.fillRect(0, 0, canvas.width, canvas.height)

//             const imgAspect = img.width / img.height
//             const canvasAspect = canvas.width / canvas.height

//             let drawWidth, drawHeight, drawX, drawY

//             if (imgAspect > canvasAspect) {
//               drawHeight = canvas.height * 0.9
//               drawWidth = drawHeight * imgAspect
//               drawX = (canvas.width - drawWidth) / 2
//               drawY = (canvas.height - drawHeight) / 2
//             } else {
//               drawWidth = canvas.width * 0.9
//               drawHeight = drawWidth / imgAspect
//               drawX = (canvas.width - drawWidth) / 2
//               drawY = (canvas.height - drawHeight) / 2
//             }

//             const animationFrames = 30 // 1 second of animation at 30fps
//             const holdFrames = (durationPerImage - 1) * 30 // Hold frames after animation

//             for (let frame = 0; frame < animationFrames; frame++) {
//               const progress = frame / animationFrames

//               ctx.fillStyle = gradient
//               ctx.fillRect(0, 0, canvas.width, canvas.height)

//               ctx.save()

//               switch (settings.transition) {
//                 case "fade":
//                   ctx.globalAlpha = progress
//                   break
//                 case "slide":
//                   ctx.translate((1 - progress) * canvas.width, 0)
//                   break
//                 case "zoom":
//                   const scale = 0.5 + progress * 0.5
//                   ctx.translate(canvas.width / 2, canvas.height / 2)
//                   ctx.scale(scale, scale)
//                   ctx.translate(-canvas.width / 2, -canvas.height / 2)
//                   break
//                 case "flip":
//                   ctx.translate(canvas.width / 2, canvas.height / 2)
//                   ctx.scale(progress, 1)
//                   ctx.translate(-canvas.width / 2, -canvas.height / 2)
//                   break
//               }

//               ctx.shadowColor = "rgba(0, 0, 0, 0.5)"
//               ctx.shadowBlur = 30
//               ctx.shadowOffsetY = 15

//               ctx.beginPath()
//               ctx.roundRect(drawX, drawY, drawWidth, drawHeight, 25)
//               ctx.clip()
//               ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)

//               ctx.restore()

//               ctx.fillStyle = "rgba(0, 0, 0, 0.7)"
//               ctx.fillRect(0, canvas.height - 150, canvas.width, 150)

//               ctx.fillStyle = "#3b82f6"
//               ctx.fillRect(50, canvas.height - 130, 100, 4)

//               ctx.fillStyle = "white"
//               ctx.font = "bold 42px Inter, sans-serif"
//               ctx.textAlign = "left"
//               ctx.fillText(`${i + 1} / ${images.length}`, 50, canvas.height - 80)

//               ctx.font = "28px Inter, sans-serif"
//               ctx.fillStyle = "#cccccc"
//               const fileName = images[i].name.length > 25 ? images[i].name.substring(0, 25) + "..." : images[i].name
//               ctx.fillText(fileName, 50, canvas.height - 40)

//               await new Promise((resolve) => setTimeout(resolve, 33)) // ~30fps
//             }

//             for (let frame = 0; frame < holdFrames; frame++) {
//               await new Promise((resolve) => setTimeout(resolve, 33))
//             }

//             resolve()
//           }
//           img.src = images[i].url
//         })
//       }

//       setProgress(95)
//       await new Promise((resolve) => setTimeout(resolve, 1000))

//       mediaRecorder.stop()
//       setProgress(100)

//       toast({
//         title: "Story created successfully!",
//         description: `Your ${totalVideoDuration}s animated story video with trimmed audio is ready for download.`,
//       })
//     } catch (error) {
//       console.error("Video generation error:", error)
//       toast({
//         title: "Error creating story",
//         description: "Something went wrong. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setIsProcessing(false)
//     }
//   }, [images, audioFile, settings, toast])

//   const handleImageUpload = useCallback(
//     (e) => {
//       const files = Array.from(e.target.files || [])
//       if (files.length === 0) return

//       if (images.length + files.length > 5) {
//         toast({
//           title: "Too many images",
//           description: "You can only upload up to 5 images for your story.",
//           variant: "destructive",
//         })
//         return
//       }

//       const newImages = files.map((file) => ({
//         id: Math.random().toString(36).substr(2, 9),
//         file,
//         url: URL.createObjectURL(file),
//         name: file.name,
//       }))

//       setImages((prev) => [...prev, ...newImages])
//       toast({
//         title: "Images uploaded",
//         description: `${files.length} image(s) added to your story.`,
//       })
//     },
//     [images.length, toast],
//   )

//   const handleAudioUpload = useCallback(
//     (e) => {
//       const file = e.target.files?.[0]
//       if (!file) return

//       if (!file.type.startsWith("audio/")) {
//         toast({
//           title: "Invalid file type",
//           description: "Please upload an audio file (MP3, WAV, etc.)",
//           variant: "destructive",
//         })
//         return
//       }

//       setAudioFile(file)
//       toast({
//         title: "Audio uploaded",
//         description: `${file.name} added to your story.`,
//       })
//     },
//     [toast],
//   )

//   const removeImage = useCallback((id) => {
//     setImages((prev) => {
//       const updated = prev.filter((img) => img.id !== id)
//       const imageToRemove = prev.find((img) => img.id === id)
//       if (imageToRemove) {
//         URL.revokeObjectURL(imageToRemove.url)
//       }
//       return updated
//     })
//   }, [])

//   const resetProject = useCallback(() => {
//     images.forEach((img) => URL.revokeObjectURL(img.url))
//     setImages([])
//     setAudioFile(null)
//     setProgress(0)
//     setIsProcessing(false)
//     toast({
//       title: "Project reset",
//       description: "All files and settings have been cleared.",
//     })
//   }, [images, toast])

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
//       <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
//         <div className="container mx-auto px-4 py-4">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-lg">
//                 <Sparkles className="w-6 h-6 text-primary-foreground" />
//               </div>
//               <h1 className="text-3xl font-bold font-serif text-foreground bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
//                 Story Maker
//               </h1>
//             </div>
//             <div className="flex items-center gap-3">
//               <Button variant="outline" size="sm" onClick={resetProject} className="shadow-sm bg-transparent">
//                 <RotateCcw className="w-4 h-4 mr-2" />
//                 Reset
//               </Button>
//               <Badge variant="secondary" className="hidden sm:inline-flex shadow-sm">
//                 {images.length}/5 images
//               </Badge>
//             </div>
//           </div>
//         </div>
//       </header>

//       <div className="container mx-auto px-4 py-8">
//         <div className="grid lg:grid-cols-3 gap-8">
//           <div className="lg:col-span-1 space-y-6">
//             <Card className="story-card">
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-semibold mb-6 font-serif flex items-center gap-2">
//                   <ImageIcon className="w-5 h-5 text-primary" />
//                   Upload Content
//                 </h2>

//                 <div className="space-y-6">
//                   <div>
//                     <Label htmlFor="images" className="text-sm font-medium text-foreground/80">
//                       Images (up to 5)
//                     </Label>
//                     <div className="mt-3 upload-area" onClick={() => imageInputRef.current?.click()}>
//                       <ImageIcon className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
//                       <p className="text-sm text-muted-foreground font-medium">
//                         Click to upload images or drag and drop
//                       </p>
//                       <p className="text-xs text-muted-foreground mt-2">PNG, JPG up to 10MB each</p>
//                     </div>
//                     <Input
//                       ref={imageInputRef}
//                       type="file"
//                       accept="image/*"
//                       multiple
//                       onChange={handleImageUpload}
//                       className="hidden"
//                     />
//                   </div>

//                   <div>
//                     <Label htmlFor="audio" className="text-sm font-medium text-foreground/80">
//                       Background Music (optional)
//                     </Label>
//                     <div className="mt-3 upload-area" onClick={() => audioInputRef.current?.click()}>
//                       <Music className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
//                       <p className="text-sm text-muted-foreground font-medium">
//                         {audioFile ? audioFile.name : "Click to upload music"}
//                       </p>
//                       <p className="text-xs text-muted-foreground mt-2">MP3, WAV up to 50MB</p>
//                     </div>
//                     <Input
//                       ref={audioInputRef}
//                       type="file"
//                       accept="audio/*"
//                       onChange={handleAudioUpload}
//                       className="hidden"
//                     />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="story-card">
//               <CardContent className="p-6">
//                 <h2 className="text-xl font-semibold mb-6 font-serif flex items-center gap-2">
//                   <Sparkles className="w-5 h-5 text-primary" />
//                   Settings
//                 </h2>

//                 <Tabs defaultValue="timing" className="w-full">
//                   <TabsList className="grid w-full grid-cols-2 bg-muted/50">
//                     <TabsTrigger
//                       value="timing"
//                       className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
//                     >
//                       Timing
//                     </TabsTrigger>
//                     <TabsTrigger
//                       value="effects"
//                       className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
//                     >
//                       Effects
//                     </TabsTrigger>
//                   </TabsList>

//                   <TabsContent value="timing" className="space-y-6 mt-6">
//                     <div>
//                       <Label className="text-sm font-medium text-foreground/80">Total video duration</Label>
//                       <div className="mt-3">
//                         <Slider
//                           value={[settings.videoDuration]}
//                           onValueChange={(value) => setSettings((prev) => ({ ...prev, videoDuration: value[0] }))}
//                           max={60}
//                           min={20}
//                           step={5}
//                           className="w-full"
//                         />
//                         <div className="flex justify-between text-xs text-muted-foreground mt-2">
//                           <span>20s</span>
//                           <span className="font-medium text-primary">{settings.videoDuration}s</span>
//                           <span>60s</span>
//                         </div>
//                       </div>
//                     </div>

//                     <div>
//                       <Label className="text-sm font-medium text-foreground/80">Duration per image</Label>
//                       <div className="mt-3">
//                         <Slider
//                           value={[settings.duration]}
//                           onValueChange={(value) => setSettings((prev) => ({ ...prev, duration: value[0] }))}
//                           max={10}
//                           min={1}
//                           step={0.5}
//                           className="w-full"
//                         />
//                         <div className="flex justify-between text-xs text-muted-foreground mt-2">
//                           <span>1s</span>
//                           <span className="font-medium text-primary">{settings.duration}s</span>
//                           <span>10s</span>
//                         </div>
//                       </div>
//                       <p className="text-xs text-muted-foreground mt-2">
//                         Actual duration will be adjusted to fit within {settings.videoDuration}s total video length
//                       </p>
//                     </div>
//                   </TabsContent>

//                   <TabsContent value="effects" className="space-y-6 mt-6">
//                     <div>
//                       <Label className="text-sm font-medium text-foreground/80">Transition effect</Label>
//                       <Select
//                         value={settings.transition}
//                         onValueChange={(value) => setSettings((prev) => ({ ...prev, transition: value }))}
//                       className="text-black" 
//                       >
//                         <SelectTrigger className="mt-3 bg-white border border-gray-300 rounded shadow">
//                           <SelectValue className="text-black" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="fade">Fade</SelectItem>
//                           <SelectItem value="slide">Slide</SelectItem>
//                           <SelectItem value="zoom">Zoom</SelectItem>
//                           <SelectItem value="flip">Flip</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                   </TabsContent>
//                 </Tabs>
//               </CardContent>
//             </Card>
//           </div>

//           <div className="lg:col-span-2 space-y-6">
//             {images.length > 0 && (
//               <Card className="story-card">
//                 <CardContent className="p-6">
//                   <h2 className="text-xl font-semibold mb-6 font-serif flex items-center gap-2">
//                     <ImageIcon className="w-5 h-5 text-primary" />
//                     Your Images ({images.length})
//                   </h2>
//                   <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
//                     {images.map((image, index) => (
//                       <div key={image.id} className="relative group">
//                         <div className="aspect-square rounded-xl overflow-hidden bg-muted shadow-md hover:shadow-lg transition-all duration-200">
//                           <img
//                             src={image.url || "/placeholder.svg"}
//                             alt={`Upload ${index + 1}`}
//                             className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
//                           />
//                         </div>
//                         <Button
//                           size="sm"
//                           variant="destructive"
//                           className="absolute -top-2 -right-2 w-7 h-7 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg"
//                           onClick={() => removeImage(image.id)}
//                         >
//                           <Trash2 className="w-3 h-3" />
//                         </Button>
//                         <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-md font-medium">
//                           {index + 1}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 </CardContent>
//               </Card>
//             )}

//             <Card className="story-card">
//               <CardContent className="p-6">
//                 <div className="flex items-center justify-between mb-6">
//                   <h2 className="text-xl font-semibold font-serif flex items-center gap-2">
//                     <Play className="w-5 h-5 text-primary" />
//                     Preview & Generate
//                   </h2>
//                   <div className="flex gap-3">
//                     <Button
//                       onClick={generateVideo}
//                       disabled={images.length === 0 || isProcessing}
//                       className="btn-primary"
//                     >
//                       {isProcessing ? (
//                         <>
//                           <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
//                           Processing...
//                         </>
//                       ) : (
//                         <>
//                           <Play className="w-4 h-4 mr-2" />
//                           Generate Video
//                         </>
//                       )}
//                     </Button>
//                   </div>
//                 </div>

//                 {isProcessing && (
//                   <div className="mb-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
//                     <div className="flex items-center justify-between text-sm mb-3">
//                       <span className="font-medium text-primary">Creating your video story...</span>
//                       <span className="font-bold text-primary">{progress}%</span>
//                     </div>
//                     <Progress value={progress} className="w-full h-2" />
//                   </div>
//                 )}

//                 <div className="flex justify-center">
//                   <div className="relative">
//                     <canvas
//                       ref={canvasRef}
//                       className="max-w-full h-auto border-2 border-border rounded-xl shadow-xl"
//                       style={{ aspectRatio: "9/16", maxHeight: "500px" }}
//                     />
//                     {images.length === 0 && (
//                       <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted/50 to-muted rounded-xl">
//                         <div className="text-center">
//                           <ImageIcon className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
//                           <p className="text-muted-foreground font-medium">Upload images to see preview</p>
//                           <p className="text-sm text-muted-foreground mt-1">Your story will appear here</p>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {progress === 100 && (
//                   <div className="mt-6 p-4 bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg border border-primary/20">
//                     <div className="flex items-center gap-2 text-primary mb-2">
//                       <Sparkles className="w-5 h-5" />
//                       <span className="font-semibold">Video created successfully!</span>
//                     </div>
//                     <p className="text-sm text-muted-foreground">
//                       Your animated Instagram story video has been generated and downloaded automatically. The video
//                       includes all your images with smooth transitions and is ready to share!
//                     </p>
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default StoryMaker



"use client"

import { useState, useRef, useCallback } from "react"

const StoryMaker = () => {
  const [images, setImages] = useState([])
  const [audioFile, setAudioFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [settings, setSettings] = useState({
    duration: 3,
    transition: "fade",
    musicVolume: 50,
    videoDuration: 35, // Total video duration in seconds
  })
  const [activeTab, setActiveTab] = useState("timing")

  const imageInputRef = useRef(null)
  const audioInputRef = useRef(null)
  const canvasRef = useRef(null)

  const showToast = (title, description, variant = "default") => {
    // Simple toast implementation
    const toast = document.createElement("div")
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${variant === "destructive" ? "#ef4444" : "#3b82f6"};
      color: white;
      padding: 1rem;
      border-radius: 0.5rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      z-index: 1000;
      max-width: 300px;
    `
    toast.innerHTML = `<strong>${title}</strong><br>${description}`
    document.body.appendChild(toast)
    setTimeout(() => document.body.removeChild(toast), 3000)
  }

  const generateVideo = useCallback(async () => {
    if (images.length === 0) {
      showToast("No images selected", "Please upload at least one image to create your story.", "destructive")
      return
    }

    setIsProcessing(true)
    setProgress(0)

    try {
      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext("2d")
      canvas.width = 1080
      canvas.height = 1920

      const totalVideoDuration = settings.videoDuration // 30-40 seconds max
      const durationPerImage = Math.min(settings.duration, totalVideoDuration / images.length)

      let audioContext = null
      let audioBuffer = null
      let audioSource = null

      if (audioFile) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)()
        const arrayBuffer = await audioFile.arrayBuffer()
        audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      }

      const stream = canvas.captureStream(30) // 30 FPS

      if (audioContext && audioBuffer) {
        const dest = audioContext.createMediaStreamDestination()
        audioSource = audioContext.createBufferSource()

        const trimmedBuffer = audioContext.createBuffer(
          audioBuffer.numberOfChannels,
          Math.min(audioBuffer.length, audioContext.sampleRate * totalVideoDuration),
          audioContext.sampleRate,
        )

        for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
          const originalData = audioBuffer.getChannelData(channel)
          const trimmedData = trimmedBuffer.getChannelData(channel)
          const copyLength = Math.min(originalData.length, trimmedData.length)
          for (let i = 0; i < copyLength; i++) {
            trimmedData[i] = originalData[i]
          }
        }

        audioSource.buffer = trimmedBuffer
        audioSource.loop = false

        const gainNode = audioContext.createGain()
        gainNode.gain.value = settings.musicVolume / 100

        audioSource.connect(gainNode)
        gainNode.connect(dest)

        const audioTrack = dest.stream.getAudioTracks()[0]
        if (audioTrack) {
          stream.addTrack(audioTrack)
        }

        audioSource.start()
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp9",
      })

      const chunks = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        if (audioSource) {
          audioSource.stop()
        }
        if (audioContext) {
          audioContext.close()
        }

        const blob = new Blob(chunks, { type: "video/webm" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "instagram-story.webm"
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)

        showToast("Video downloaded!", `Your ${totalVideoDuration}s Instagram story video has been saved with audio.`)
      }

      mediaRecorder.start()

      for (let i = 0; i < images.length; i++) {
        setProgress((i / images.length) * 90)

        const img = new Image()
        img.crossOrigin = "anonymous"

        await new Promise((resolve) => {
          img.onload = async () => {
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
            gradient.addColorStop(0, "#1a1a1a")
            gradient.addColorStop(0.5, "#2d2d2d")
            gradient.addColorStop(1, "#1a1a1a")
            ctx.fillStyle = gradient
            ctx.fillRect(0, 0, canvas.width, canvas.height)

            const imgAspect = img.width / img.height
            const canvasAspect = canvas.width / canvas.height

            let drawWidth, drawHeight, drawX, drawY

            if (imgAspect > canvasAspect) {
              drawHeight = canvas.height * 0.9
              drawWidth = drawHeight * imgAspect
              drawX = (canvas.width - drawWidth) / 2
              drawY = (canvas.height - drawHeight) / 2
            } else {
              drawWidth = canvas.width * 0.9
              drawHeight = drawWidth / imgAspect
              drawX = (canvas.width - drawWidth) / 2
              drawY = (canvas.height - drawHeight) / 2
            }

            const animationFrames = 30 // 1 second of animation at 30fps
            const holdFrames = (durationPerImage - 1) * 30 // Hold frames after animation

            for (let frame = 0; frame < animationFrames; frame++) {
              const progress = frame / animationFrames

              ctx.fillStyle = gradient
              ctx.fillRect(0, 0, canvas.width, canvas.height)

              ctx.save()

              switch (settings.transition) {
                case "fade":
                  ctx.globalAlpha = progress
                  break
                case "slide":
                  ctx.translate((1 - progress) * canvas.width, 0)
                  break
                case "zoom":
                  const scale = 0.5 + progress * 0.5
                  ctx.translate(canvas.width / 2, canvas.height / 2)
                  ctx.scale(scale, scale)
                  ctx.translate(-canvas.width / 2, -canvas.height / 2)
                  break
                case "flip":
                  ctx.translate(canvas.width / 2, canvas.height / 2)
                  ctx.scale(progress, 1)
                  ctx.translate(-canvas.width / 2, -canvas.height / 2)
                  break
                case "rotate":
                  ctx.translate(canvas.width / 2, canvas.height / 2)
                  ctx.rotate((1 - progress) * Math.PI * 2)
                  ctx.translate(-canvas.width / 2, -canvas.height / 2)
                  break
                case "bounce":
                  const bounceScale = 0.8 + 0.2 * Math.sin(progress * Math.PI)
                  ctx.translate(canvas.width / 2, canvas.height / 2)
                  ctx.scale(bounceScale, bounceScale)
                  ctx.translate(-canvas.width / 2, -canvas.height / 2)
                  break
                case "wipe":
                  ctx.beginPath()
                  ctx.rect(0, 0, canvas.width * progress, canvas.height)
                  ctx.clip()
                  break
                case "spiral":
                  ctx.translate(canvas.width / 2, canvas.height / 2)
                  ctx.rotate(progress * Math.PI * 4)
                  ctx.scale(progress, progress)
                  ctx.translate(-canvas.width / 2, -canvas.height / 2)
                  break
              }

              ctx.shadowColor = "rgba(0, 0, 0, 0.5)"
              ctx.shadowBlur = 30
              ctx.shadowOffsetY = 15

              ctx.beginPath()
              ctx.roundRect(drawX, drawY, drawWidth, drawHeight, 25)
              ctx.clip()
              ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)

              ctx.restore()

              await new Promise((resolve) => setTimeout(resolve, 33)) // ~30fps
            }

            for (let frame = 0; frame < holdFrames; frame++) {
              await new Promise((resolve) => setTimeout(resolve, 33))
            }

            resolve()
          }
          img.src = images[i].url
        })
      }

      setProgress(95)
      await new Promise((resolve) => setTimeout(resolve, 1000))

      mediaRecorder.stop()
      setProgress(100)

      showToast(
        "Story created successfully!",
        `Your ${totalVideoDuration}s animated story video with trimmed audio is ready for download.`,
      )
    } catch (error) {
      console.error("Video generation error:", error)
      showToast("Error creating story", "Something went wrong. Please try again.", "destructive")
    } finally {
      setIsProcessing(false)
    }
  }, [images, audioFile, settings])

  const handleImageUpload = useCallback(
    (e) => {
      const files = Array.from(e.target.files || [])
      if (files.length === 0) return

      if (images.length + files.length > 10) {
        showToast("Too many images", "You can only upload up to 10 images for your story.", "destructive")
        return
      }

      const newImages = files.map((file) => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        url: URL.createObjectURL(file),
        name: file.name,
      }))

      setImages((prev) => [...prev, ...newImages])
      showToast("Images uploaded", `${files.length} image(s) added to your story.`)
    },
    [images.length],
  )

  const handleAudioUpload = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("audio/")) {
      showToast("Invalid file type", "Please upload an audio file (MP3, WAV, etc.)", "destructive")
      return
    }

    setAudioFile(file)
    showToast("Audio uploaded", `${file.name} added to your story.`)
  }, [])

  const removeImage = useCallback((id) => {
    setImages((prev) => {
      const updated = prev.filter((img) => img.id !== id)
      const imageToRemove = prev.find((img) => img.id === id)
      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.url)
      }
      return updated
    })
  }, [])

  const resetProject = useCallback(() => {
    images.forEach((img) => URL.revokeObjectURL(img.url))
    setImages([])
    setAudioFile(null)
    setProgress(0)
    setIsProcessing(false)
    showToast("Project reset", "All files and settings have been cleared.")
  }, [images])

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)" }}>
      <header>
        <div className="container">
          <div className="header-content">
            <div className="logo-section">
              <div className="logo-icon">
                <span style={{ color: "white", fontSize: "1.5rem" }}>✨</span>
              </div>
              <h1 className="logo-text">Story Maker</h1>
            </div>
            <div className="header-actions">
              <button className="btn btn-outline" onClick={resetProject}>
                <span style={{ marginRight: "0.5rem" }}>↻</span>
                Reset
              </button>
              <div className="badge">{images.length}/10 images</div>
            </div>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="main-grid">
          <div className="content-section">
            <div className="story-card">
              <div className="p-6">
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "600",
                    marginBottom: "1.5rem",
                    fontFamily: "Georgia, serif",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span style={{ color: "#3b82f6" }}>🖼️</span>
                  Upload Content
                </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <div>
                    <label className="form-label">Images (up to 10)</label>
                    <div className="upload-area" onClick={() => imageInputRef.current?.click()}>
                      <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🖼️</div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                        Click to upload images or drag and drop
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.5rem" }}>
                        PNG, JPG up to 10MB each
                      </p>
                    </div>
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>

                  <div>
                    <label className="form-label">Background Music (optional)</label>
                    <div className="upload-area" onClick={() => audioInputRef.current?.click()}>
                      <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🎵</div>
                      <p style={{ fontSize: "0.875rem", color: "#64748b", fontWeight: "500" }}>
                        {audioFile ? audioFile.name : "Click to upload music"}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.5rem" }}>MP3, WAV up to 50MB</p>
                    </div>
                    <input
                      ref={audioInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="story-card">
              <div className="p-6">
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "600",
                    marginBottom: "1.5rem",
                    fontFamily: "Georgia, serif",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span style={{ color: "#3b82f6" }}>✨</span>
                  Settings
                </h2>

                <div className="tabs-container">
                  <div className="tabs-list">
                    <button
                      className={`tab-trigger ${activeTab === "timing" ? "active" : ""}`}
                      onClick={() => setActiveTab("timing")}
                    >
                      Timing
                    </button>
                    <button
                      className={`tab-trigger ${activeTab === "effects" ? "active" : ""}`}
                      onClick={() => setActiveTab("effects")}
                    >
                      Effects
                    </button>
                  </div>

                  {activeTab === "timing" && (
                    <div className="tab-content">
                      <div className="form-group">
                        <label className="form-label">Total video duration</label>
                        <div className="slider-container">
                          <input
                            type="range"
                            className="slider"
                            value={settings.videoDuration}
                            onChange={(e) =>
                              setSettings((prev) => ({ ...prev, videoDuration: Number.parseInt(e.target.value) }))
                            }
                            max="60"
                            min="20"
                            step="5"
                          />
                          <div className="slider-labels">
                            <span>20s</span>
                            <span className="font-medium text-primary">{settings.videoDuration}s</span>
                            <span>60s</span>
                          </div>
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Duration per image</label>
                        <div className="slider-container">
                          <input
                            type="range"
                            className="slider"
                            value={settings.duration}
                            onChange={(e) =>
                              setSettings((prev) => ({ ...prev, duration: Number.parseFloat(e.target.value) }))
                            }
                            max="10"
                            min="1"
                            step="0.5"
                          />
                          <div className="slider-labels">
                            <span>1s</span>
                            <span className="font-medium text-primary">{settings.duration}s</span>
                            <span>10s</span>
                          </div>
                        </div>
                        <p style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.5rem" }}>
                          Actual duration will be adjusted to fit within {settings.videoDuration}s total video length
                        </p>
                      </div>
                    </div>
                  )}

                  {activeTab === "effects" && (
                    <div className="tab-content">
                      <div className="form-group">
                        <label className="form-label">Transition effect</label>
                        <div className="select-container">
                          <select
                            className="select"
                            value={settings.transition}
                            onChange={(e) => setSettings((prev) => ({ ...prev, transition: e.target.value }))}
                            style={{
                              color: "#000000",
                              backgroundColor: "#ffffff",
                              border: "1px solid #d1d5db",
                              borderRadius: "0.375rem",
                              padding: "0.5rem",
                              width: "100%",
                              fontSize: "0.875rem",
                            }}
                          >
                            <option value="fade" style={{ color: "#000000" }}>
                              Fade
                            </option>
                            <option value="slide" style={{ color: "#000000" }}>
                              Slide
                            </option>
                            <option value="zoom" style={{ color: "#000000" }}>
                              Zoom
                            </option>
                            <option value="flip" style={{ color: "#000000" }}>
                              Flip
                            </option>
                            <option value="rotate" style={{ color: "#000000" }}>
                              Rotate
                            </option>
                            <option value="bounce" style={{ color: "#000000" }}>
                              Bounce
                            </option>
                            <option value="wipe" style={{ color: "#000000" }}>
                              Wipe
                            </option>
                            <option value="spiral" style={{ color: "#000000" }}>
                              Spiral
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="content-section">
            {images.length > 0 && (
              <div className="story-card">
                <div className="p-6">
                  <h2
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: "600",
                      marginBottom: "1.5rem",
                      fontFamily: "Georgia, serif",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span style={{ color: "#3b82f6" }}>🖼️</span>
                    Your Images ({images.length})
                  </h2>
                  <div className="image-grid">
                    {images.map((image, index) => (
                      <div key={image.id} className="image-item">
                        <img src={image.url || "/placeholder.svg"} alt={`Upload ${index + 1}`} />
                        <button className="image-remove" onClick={() => removeImage(image.id)}>
                          ×
                        </button>
                        <div className="image-number">{index + 1}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="story-card">
              <div className="p-6">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "1.5rem",
                  }}
                >
                  <h2
                    style={{
                      fontSize: "1.25rem",
                      fontWeight: "600",
                      fontFamily: "Georgia, serif",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <span style={{ color: "#3b82f6" }}>▶️</span>
                    Preview & Generate
                  </h2>
                  <button
                    className="btn btn-primary"
                    onClick={generateVideo}
                    disabled={images.length === 0 || isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <div className="spinner" style={{ marginRight: "0.5rem" }}></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <span style={{ marginRight: "0.5rem" }}>▶️</span>
                        Generate Video
                      </>
                    )}
                  </button>
                </div>

                {isProcessing && (
                  <div className="processing-container">
                    <div className="processing-header">
                      <span className="processing-title">Creating your video story...</span>
                      <span className="processing-percentage">{progress}%</span>
                    </div>
                    <div className="progress-container">
                      <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                )}

                <div className="canvas-container">
                  <div style={{ position: "relative" }}>
                    <canvas ref={canvasRef} className="preview-canvas" />
                    {images.length === 0 && (
                      <div className="canvas-placeholder">
                        <div className="text-center">
                          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>🖼️</div>
                          <p style={{ color: "#64748b", fontWeight: "500" }}>Upload images to see preview</p>
                          <p style={{ fontSize: "0.875rem", color: "#64748b", marginTop: "0.25rem" }}>
                            Your story will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {progress === 100 && (
                  <div className="success-message">
                    <div className="success-title">
                      <span>✨</span>
                      <span>Video created successfully!</span>
                    </div>
                    <p className="success-description">
                      Your animated Instagram story video has been generated and downloaded automatically. The video
                      includes all your images with smooth transitions and is ready to share!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoryMaker

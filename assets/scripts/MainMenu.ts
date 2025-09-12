import {
	_decorator,
	assetManager,
	Component,
	director,
	Node,
	resources,
	log,
	EventTouch,
	input,
	Input,
	AudioSource,
	AudioClip,
} from "cc";
const { ccclass, property } = _decorator;

@ccclass("MainMenu")
export class MainMenu extends Component {
	@property(AudioClip)
	backgroundMusic: AudioClip | null = null;

	private static globalMusicNode: Node | null = null;
	private static globalAudioSource: AudioSource | null = null;

	onLoad() {
		// Initialize global persistent music immediately when app starts
		this.initGlobalBackgroundMusic();
	}

	private initGlobalBackgroundMusic() {
		// Check if global music is already playing
		if (MainMenu.globalMusicNode && MainMenu.globalAudioSource) {
			log("🎵 Global background music already initialized");
			return;
		}

		// Create persistent music node
		const musicNode = new Node("__GLOBAL_BACKGROUND_MUSIC__");
		const audioSource = musicNode.addComponent(AudioSource);

		// Set the music clip directly (you'll need to assign this in the editor)
		if (this.backgroundMusic) {
			audioSource.clip = this.backgroundMusic;
		}

		// Configure audio settings
		audioSource.loop = true;
		audioSource.playOnAwake = true;
		audioSource.volume = 0.7; // Adjust volume as needed

		// Make the node persistent across scenes
		director.addPersistRootNode(musicNode);

		// Start playing immediately
		audioSource.play();

		// Store references globally
		MainMenu.globalMusicNode = musicNode;
		MainMenu.globalAudioSource = audioSource;

		log("🎵 Global background music initialized and playing");
	}

	// Method to control music volume from anywhere
	public static setMusicVolume(volume: number) {
		if (MainMenu.globalAudioSource) {
			MainMenu.globalAudioSource.volume = volume;
			localStorage.setItem("gameVolume", volume.toString());
		}
	}

	// Method to stop music (if needed)
	public static stopMusic() {
		if (MainMenu.globalAudioSource) {
			MainMenu.globalAudioSource.stop();
		}
	}

	// Method to resume music (if needed)
	public static playMusic() {
		if (MainMenu.globalAudioSource) {
			MainMenu.globalAudioSource.play();
		}
	}
	start() {
		log("🚀 MainMenu started successfully!");
		log("📍 MainMenu script attached to node:", this.node.name);

		// Load saved volume and apply it
		this.loadSavedVolume();

		// Add global touch debugging
		this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
		input.on(Input.EventType.TOUCH_START, this.onGlobalTouch, this);
	}

	private loadSavedVolume() {
		const savedVolume = localStorage.getItem("gameVolume");
		if (savedVolume && MainMenu.globalAudioSource) {
			const volume = parseFloat(savedVolume);
			MainMenu.globalAudioSource.volume = volume;
			log("🔊 Loaded saved volume:", volume);
		}
	}

	update(deltaTime: number) {}

	onBtnPlay() {
		log("🎉 BUTTON CLICKED! MainMenu.onBtnPlay() called");
		console.log("btn clicked..");

		log("📋 Loading level-001 scene...");
		director.loadScene("level-001");
	}

	onTouchStart(event: EventTouch) {
		log("👆 Touch detected on Canvas node at:", event.getLocation());
	}

	onGlobalTouch(event: EventTouch) {
		log("🌍 Global touch detected at:", event.getLocation());
	}

	onDestroy() {
		// Clean up listeners
		this.node.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
		input.off(Input.EventType.TOUCH_START, this.onGlobalTouch, this);
	}
}

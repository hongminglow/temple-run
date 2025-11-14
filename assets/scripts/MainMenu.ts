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
	Prefab,
	instantiate,
	UITransform,
	Label,
	Button,
	Canvas,
	Color,
	UIOpacity,
	BlockInputEvents,
	tween,
	Vec3,
	Graphics,
	Size,
	Layers,
} from "cc";
const { ccclass, property } = _decorator;

@ccclass("MainMenu")
export class MainMenu extends Component {
	@property(AudioClip)
	backgroundMusic: AudioClip | null = null;

	private static globalMusicNode: Node | null = null;
	private static globalAudioSource: AudioSource | null = null;
	private settingsModal: Node | null = null;
	private modalPanel: Node | null = null;
	private modalBackdrop: Node | null = null;
	private settingsBtnCachedInteractable: boolean | null = null;
	private volumeSliderKnob: Node | null = null;
	private volumeLabelRef: Label | null = null;
	private readonly volumeSliderWidth = 300;
	private readonly volumeSliderKnobRadius = 12;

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

	onSettingBtnPlay() {
		log("⚙️ Settings button clicked!");
		this.showSettingsModal();
	}

	private showSettingsModal() {
		if (this.settingsModal) {
			this.settingsModal.active = true;
			this.syncVolumeSliderFromAudio();
			this.runOpenAnimation();
			// Disable settings button while modal is open
			this.setSettingsButtonInteractable(false);
			// Ensure it's absolutely on top
			this.settingsModal.setSiblingIndex(this.node.children.length - 1);
			return;
		}

		// Create settings modal
		this.settingsModal = this.createSettingsModal();
		this.node.addChild(this.settingsModal);
		// Ensure it's on top
		this.settingsModal.setSiblingIndex(this.node.children.length - 1);
		this.syncVolumeSliderFromAudio();
		this.runOpenAnimation();
		// Disable settings button while modal is open
		this.setSettingsButtonInteractable(false);
	}

	private createSettingsModal(): Node {
		// Main modal container (covers the full Canvas)
		const modal = new Node("SettingsModal");
		modal.layer = Layers.Enum.UI_2D;
		const modalTransform = modal.addComponent(UITransform);
		const parentUi = this.node.getComponent(UITransform);
		// Match parent (Canvas) size; fallback to 960x640 if unavailable
		if (parentUi) {
			modalTransform.setContentSize(parentUi.contentSize);
		} else {
			modalTransform.setContentSize(960, 640);
		}
		modalTransform.setAnchorPoint(0.5, 0.5);
		modal.setPosition(0, 0, 100);

		// Add overall opacity control
		const modalOpacity = modal.addComponent(UIOpacity);
		modalOpacity.opacity = 0; // start hidden for animation

		// Backdrop node (separate child to catch input and dim background)
		const backdrop = new Node("Backdrop");
		backdrop.layer = Layers.Enum.UI_2D;
		const backdropUi = backdrop.addComponent(UITransform);
		// Compute a backdrop size that fully covers the visible UI (prefer Background size if larger)
		let baseW = modalTransform.contentSize.width;
		let baseH = modalTransform.contentSize.height;
		const bgNode = this.node.getChildByName("Background");
		if (bgNode) {
			const bgUi = bgNode.getComponent(UITransform);
			if (bgUi) {
				baseW = Math.max(baseW, bgUi.contentSize.width);
				baseH = Math.max(baseH, bgUi.contentSize.height);
			}
		}
		// Add a little margin to be safe
		backdropUi.setContentSize(new Size(baseW + 20, baseH + 20));
		backdropUi.setAnchorPoint(0.5, 0.5);
		backdrop.setPosition(0, 0, 0);
		// Use Graphics to draw a solid dim backdrop (no sprite asset needed)
		const backdropG = backdrop.addComponent(Graphics);
		backdropG.clear();
		const bw = backdropUi.contentSize.width;
		const bh = backdropUi.contentSize.height;
		backdropG.fillColor = new Color(0, 0, 0, 180);
		backdropG.rect(-bw / 2, -bh / 2, bw, bh);
		backdropG.fill();
		backdrop.addComponent(BlockInputEvents); // block input to underlying UI
		const backdropOpacity = backdrop.addComponent(UIOpacity);
		backdropOpacity.opacity = 0; // start transparent for fade-in
		// Click on backdrop closes the modal
		backdrop.on(Input.EventType.TOUCH_END, () => {
			this.hideSettingsModal();
		});

		// Modal panel (content)
		const panel = new Node("Panel");
		panel.layer = Layers.Enum.UI_2D;
		const panelTransform = panel.addComponent(UITransform);
		panelTransform.setContentSize(400, 300);
		panelTransform.setAnchorPoint(0.5, 0.5);
		panel.setPosition(0, 0, 10);

		// Use Graphics to draw a white panel background with slight rounding
		const panelG = panel.addComponent(Graphics);
		panelG.clear();
		panelG.fillColor = new Color(255, 255, 255, 255);
		panelG.roundRect(-200, -150, 400, 300, 14);
		panelG.fill();
		// Draw panel above backdrop
		(panelG as any).priority = 100; // ensure above backdrop if priorities are used
		// Visual emphasis: start slightly scaled down and faded out
		panel.setScale(new Vec3(0.92, 0.92, 1));
		const panelOpacity = panel.addComponent(UIOpacity);
		panelOpacity.opacity = 0;

		// Title
		const title = new Node("Title");
		title.layer = Layers.Enum.UI_2D;
		const titleTransform = title.addComponent(UITransform);
		titleTransform.setContentSize(300, 50);
		titleTransform.setAnchorPoint(0.5, 0.5);
		title.setPosition(0, 100, 5);

		const titleLabel = title.addComponent(Label);
		titleLabel.string = "Settings";
		titleLabel.fontSize = 36;
		titleLabel.color = new Color(0, 0, 0, 255); // Black text
		titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
		titleLabel.verticalAlign = Label.VerticalAlign.CENTER;

		// Volume label
		const volumeLabel = new Node("VolumeLabel");
		volumeLabel.layer = Layers.Enum.UI_2D;
		const volumeLabelTransform = volumeLabel.addComponent(UITransform);
		volumeLabelTransform.setContentSize(200, 30);
		volumeLabelTransform.setAnchorPoint(0.5, 0.5);
		volumeLabel.setPosition(0, 20, 5);

		const volumeLabelComp = volumeLabel.addComponent(Label);
		volumeLabelComp.string = "Music Volume";
		volumeLabelComp.fontSize = 24;
		volumeLabelComp.color = new Color(0, 0, 0, 255);
		volumeLabelComp.horizontalAlign = Label.HorizontalAlign.CENTER;
		this.volumeLabelRef = volumeLabelComp;
		this.updateVolumeLabel(this.getCurrentVolume());

		// Close button (simplified)
		const closeBtn = new Node("CloseButton");
		closeBtn.layer = Layers.Enum.UI_2D;
		const closeBtnTransform = closeBtn.addComponent(UITransform);
		closeBtnTransform.setContentSize(140, 50);
		closeBtnTransform.setAnchorPoint(0.5, 0.5);
		closeBtn.setPosition(0, -80, 5);

		const closeBtnComp = closeBtn.addComponent(Button);
		// Configure button target/transition to ensure clicks are detected
		closeBtnComp.target = closeBtn;
		closeBtnComp.transition = Button.Transition.SCALE;
		closeBtnComp.zoomScale = 1.05;
		// Listen for both Button click and direct touch to be robust
		closeBtnComp.node.on(Button.EventType.CLICK, this.hideSettingsModal, this);
		closeBtnComp.node.on(
			Node.EventType.TOUCH_END,
			(e: EventTouch) => {
				this.hideSettingsModal();
			},
			this
		);

		// Close button label
		const closeBtnLabel = new Node("Label");
		closeBtnLabel.layer = Layers.Enum.UI_2D;
		const closeBtnLabelTransform = closeBtnLabel.addComponent(UITransform);
		closeBtnLabelTransform.setContentSize(80, 30);
		closeBtnLabelTransform.setAnchorPoint(0.5, 0.5);

		const closeBtnLabelComp = closeBtnLabel.addComponent(Label);
		closeBtnLabelComp.string = "Close";
		closeBtnLabelComp.fontSize = 20;
		closeBtnLabelComp.color = new Color(0, 0, 0, 255);
		closeBtnLabelComp.horizontalAlign = Label.HorizontalAlign.CENTER;
		closeBtnLabelComp.verticalAlign = Label.VerticalAlign.CENTER;

		// Volume slider (custom)
		const sliderNode = new Node("VolumeSlider");
		sliderNode.layer = Layers.Enum.UI_2D;
		const sliderTransform = sliderNode.addComponent(UITransform);
		const sliderHitWidth = this.volumeSliderWidth + this.volumeSliderKnobRadius * 2;
		sliderTransform.setContentSize(sliderHitWidth, 60);
		sliderTransform.setAnchorPoint(0.5, 0.5);
		sliderNode.setPosition(0, -20, 5);

		// Draw visual track and knob so slider is visible
		const track = new Node("Track");
		track.layer = Layers.Enum.UI_2D;
		const trackUi = track.addComponent(UITransform);
		trackUi.setContentSize(this.volumeSliderWidth, 6);
		const trackG = track.addComponent(Graphics);
		trackG.fillColor = new Color(200, 200, 200, 255);
		trackG.roundRect(-this.volumeSliderWidth / 2, -3, this.volumeSliderWidth, 6, 3);
		trackG.fill();
		sliderNode.addChild(track);

		const knob = new Node("Knob");
		knob.layer = Layers.Enum.UI_2D;
		const knobUi = knob.addComponent(UITransform);
		const knobDiameter = this.volumeSliderKnobRadius * 2;
		knobUi.setContentSize(knobDiameter, knobDiameter);
		const knobVisual = new Node("KnobVisual");
		knobVisual.layer = Layers.Enum.UI_2D;
		const knobVisualUi = knobVisual.addComponent(UITransform);
		knobVisualUi.setContentSize(knobDiameter, knobDiameter);
		const knobG = knobVisual.addComponent(Graphics);
		knobG.fillColor = new Color(60, 60, 60, 255);
		knobG.circle(0, 0, this.volumeSliderKnobRadius);
		knobG.fill();
		knob.addChild(knobVisual);
		sliderNode.addChild(knob);
		this.volumeSliderKnob = knob;

		const initialVolume = this.getCurrentVolume();
		this.updateVolumeSliderVisual(initialVolume);

		const setProgressFromTouch = (e: EventTouch) => {
			const ui = e.getUILocation();
			const local = sliderTransform.convertToNodeSpaceAR(new Vec3(ui.x, ui.y, 0));
			const progress = this.progressFromLocalSliderX(local.x);
			this.applyVolumeFromSlider(progress);
		};

		sliderNode.on(Node.EventType.TOUCH_START, setProgressFromTouch, this);
		sliderNode.on(Node.EventType.TOUCH_MOVE, setProgressFromTouch, this);
		knob.on(Node.EventType.TOUCH_START, setProgressFromTouch, this);
		knob.on(Node.EventType.TOUCH_MOVE, setProgressFromTouch, this);

		// Assemble hierarchy
		closeBtn.addChild(closeBtnLabel);
		panel.addChild(title);
		panel.addChild(volumeLabel);
		panel.addChild(sliderNode);
		panel.addChild(closeBtn);
		modal.addChild(backdrop);
		modal.addChild(panel);

		// Keep refs for animations and interactions
		this.modalPanel = panel;
		this.modalBackdrop = backdrop;

		return modal;
	}

	private hideSettingsModal() {
		if (!this.settingsModal) return;
		this.runCloseAnimation(() => {
			if (this.settingsModal) this.settingsModal.active = false;
			// Re-enable settings button after closing modal
			this.setSettingsButtonInteractable(true);
		});
	}

	private setSettingsButtonInteractable(enabled: boolean) {
		const btnNode = this.node.getChildByName("BtnSettings");
		if (!btnNode) return;
		const btn = btnNode.getComponent(Button);
		if (!btn) return;
		if (this.settingsBtnCachedInteractable === null) {
			this.settingsBtnCachedInteractable = btn.interactable;
		}
		btn.interactable = enabled;
	}

	private runOpenAnimation() {
		if (!this.settingsModal) return;
		const modalOpacity = this.settingsModal.getComponent(UIOpacity);
		const panel = this.modalPanel;
		const backdrop = this.modalBackdrop;
		if (!modalOpacity || !panel || !backdrop) return;

		// Reset initial states
		modalOpacity.opacity = 0;
		const panelOpacity = panel.getComponent(UIOpacity);
		const backdropOpacity = backdrop.getComponent(UIOpacity);
		if (panelOpacity) panelOpacity.opacity = 0;
		if (backdropOpacity) backdropOpacity.opacity = 0;
		panel.setScale(new Vec3(0.92, 0.92, 1));

		// Parallel tweens: fade in backdrop and panel, scale panel up
		tween(modalOpacity).to(0.15, { opacity: 255 }).start();
		if (backdropOpacity) tween(backdropOpacity).to(0.15, { opacity: 200 }).start();
		if (panelOpacity) tween(panelOpacity).to(0.2, { opacity: 255 }).start();
		tween(panel)
			.to(0.2, { scale: new Vec3(1, 1, 1) })
			.start();
	}

	private runCloseAnimation(onFinished?: () => void) {
		if (!this.settingsModal) return;
		const modalOpacity = this.settingsModal.getComponent(UIOpacity);
		const panel = this.modalPanel;
		const backdrop = this.modalBackdrop;
		if (!modalOpacity || !panel || !backdrop) {
			onFinished && onFinished();
			return;
		}

		const panelOpacity = panel.getComponent(UIOpacity);
		const backdropOpacity = backdrop.getComponent(UIOpacity);

		let finishedCount = 0;
		const done = () => {
			finishedCount++;
			if (finishedCount >= 2) {
				onFinished && onFinished();
			}
		};

		// Fade out and scale down slightly
		if (panelOpacity) tween(panelOpacity).to(0.15, { opacity: 0 }).call(done).start();
		tween(panel)
			.to(0.15, { scale: new Vec3(0.96, 0.96, 1) })
			.start();
		if (backdropOpacity) tween(backdropOpacity).to(0.15, { opacity: 0 }).call(done).start();
		// Also fade the whole modal quickly
		if (modalOpacity) tween(modalOpacity).to(0.15, { opacity: 0 }).start();
	}

	private getCurrentVolume(): number {
		if (MainMenu.globalAudioSource) {
			return MainMenu.globalAudioSource.volume;
		}
		const saved = localStorage.getItem("gameVolume");
		return saved ? parseFloat(saved) : 0.7;
	}

	private clamp01(value: number) {
		return Math.max(0, Math.min(1, value));
	}

	private getSliderKnobMinX() {
		return -this.volumeSliderWidth / 2 + this.volumeSliderKnobRadius;
	}

	private getSliderKnobMaxX() {
		return this.volumeSliderWidth / 2 - this.volumeSliderKnobRadius;
	}

	private progressFromLocalSliderX(localX: number) {
		const minX = this.getSliderKnobMinX();
		const maxX = this.getSliderKnobMaxX();
		const clampedX = Math.max(minX, Math.min(maxX, localX));
		return (clampedX - minX) / (maxX - minX);
	}

	private updateVolumeSliderVisual(volume: number) {
		if (!this.volumeSliderKnob) return;
		const clamped = this.clamp01(volume);
		const minX = this.getSliderKnobMinX();
		const maxX = this.getSliderKnobMaxX();
		const posX = minX + clamped * (maxX - minX);
		this.volumeSliderKnob.setPosition(posX, 0, 0);
	}

	private updateVolumeLabel(volume: number) {
		if (!this.volumeLabelRef) return;
		const percent = Math.round(this.clamp01(volume) * 100);
		this.volumeLabelRef.string = `Music Volume (${percent}%)`;
	}

	private applyVolumeFromSlider(value: number) {
		const clamped = this.clamp01(value);
		MainMenu.setMusicVolume(clamped);
		this.updateVolumeSliderVisual(clamped);
		this.updateVolumeLabel(clamped);
		log(`🔊 Volume set to: ${clamped.toFixed(2)}`);
	}

	private syncVolumeSliderFromAudio() {
		const volume = this.getCurrentVolume();
		this.updateVolumeSliderVisual(volume);
		this.updateVolumeLabel(volume);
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

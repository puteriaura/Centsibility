using UnityEngine;

/// <summary>
/// Attach this to the same GameObject as your Animator (it needs an
/// AudioSource on that object too). Call these methods from Animation
/// Events so sound/VFX fire on the exact frame you want — e.g. the frame a
/// foot visually touches the ground — instead of approximating the timing
/// from gameplay code.
///
/// To wire up an Animation Event in Unity:
///   1. Select the animation clip in the Animation window.
///   2. Scrub the playhead to the frame you want (e.g. foot-down).
///   3. Right-click the timeline -> "Add Animation Event".
///   4. Set the Function dropdown to one of the methods below.
///   5. Fill in the matching parameter (drag in an AudioClip / ParticleSystem).
///
/// This is the single most reusable pattern for game feel: it decouples
/// "when something looks like it should happen" from "when the code thinks
/// it happens," and lets an animator tune feedback timing without touching
/// a script.
/// </summary>
[RequireComponent(typeof(AudioSource))]
public class AnimatorFunctions : MonoBehaviour
{
    [Tooltip("Optional default particle system used by PlayDefaultParticle(), " +
             "e.g. a dust puff parented near the character's feet.")]
    [SerializeField] private ParticleSystem defaultParticle;

    private AudioSource audioSource;

    private void Awake()
    {
        audioSource = GetComponent<AudioSource>();
    }

    /// <summary>Play a one-shot sound. Wire an AudioClip directly to the Animation Event.</summary>
    public void PlaySound(AudioClip clip)
    {
        if (clip == null || audioSource == null) return;
        audioSource.PlayOneShot(clip);
    }

    /// <summary>Play a one-shot sound at reduced volume — handy for a quieter "land" vs. "jump".</summary>
    public void PlaySoundQuiet(AudioClip clip)
    {
        if (clip == null || audioSource == null) return;
        audioSource.PlayOneShot(clip, 0.5f);
    }

    /// <summary>Play the assigned default particle effect (e.g. a footstep dust puff).</summary>
    public void PlayDefaultParticle()
    {
        if (defaultParticle == null) return;
        defaultParticle.Play();
    }

    /// <summary>Play an arbitrary particle system — assign it per-event if there's more than one.</summary>
    public void PlayParticle(ParticleSystem ps)
    {
        if (ps == null) return;
        ps.Play();
    }
}

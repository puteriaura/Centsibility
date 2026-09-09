using UnityEngine;

/// <summary>
/// Plays a random clip from a pool, with a small amount of pitch jitter, so
/// a handful of recorded variations (e.g. 3-4 footstep sounds) doesn't feel
/// repetitive on every call. Call PlayRandom() from code, or wire it
/// directly to an Animation Event (it takes no parameters, so it wires up
/// with no extra setup).
/// </summary>
[RequireComponent(typeof(AudioSource))]
public class RandomAudioPlayer : MonoBehaviour
{
    [SerializeField] private AudioClip[] clips;
    [SerializeField, Range(0f, 1f)] private float volume = 1f;

    [Tooltip("Random pitch jitter applied around 1.0, e.g. 0.05 = +/-5%.")]
    [SerializeField, Range(0f, 0.3f)] private float pitchJitter = 0.05f;

    private AudioSource audioSource;
    private int lastIndex = -1;

    private void Awake()
    {
        audioSource = GetComponent<AudioSource>();
    }

    /// <summary>Plays a random clip from the pool, avoiding an immediate repeat when possible.</summary>
    public void PlayRandom()
    {
        if (clips == null || clips.Length == 0 || audioSource == null) return;

        int index = Random.Range(0, clips.Length);
        if (clips.Length > 1)
        {
            while (index == lastIndex)
            {
                index = Random.Range(0, clips.Length);
            }
        }
        lastIndex = index;

        audioSource.pitch = 1f + Random.Range(-pitchJitter, pitchJitter);
        audioSource.PlayOneShot(clips[index], volume);
    }
}
